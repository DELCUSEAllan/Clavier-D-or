<?php

namespace Tests\Feature\Partie;

use App\Models\Partie;
use App\Models\Theme;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SuspensionPartieTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed();
    }

    public function test_niveau_reussi_suspendu_sans_confirmation(): void
    {
        $partiePrincipale = $this->creerPartiePrincipale();

        $rejeu = $this->demarrerRejeu();

        $this->assertSame(
            'en_pause',
            $partiePrincipale->refresh()->statut
        );

        $this->assertNull($partiePrincipale->date_fin);
        $this->assertTrue((bool) $rejeu->est_rejeu);
        $this->assertSame('en_cours', $rejeu->statut);
    }

    public function test_restauration_apres_rejeu_gagne(): void
    {
        $partiePrincipale = $this->creerPartiePrincipale();

        $rejeu = $this->demarrerRejeu();

        $questions = $rejeu->questionsPosees()
            ->orderBy('ordre')
            ->get();

        foreach ($questions as $question) {
            $this->postJson(
                "/api/parties/{$rejeu->id}/repondre",
                [
                    'question_posee_id' => $question->id,
                    'reponse' => $question
                        ->contenu_fige['reponse_correcte'],
                ]
            )->assertOk();
        }

        $this->assertSame(
            'rejeu_reussi',
            $rejeu->refresh()->statut
        );

        $this->verifierRestaurationPartiePrincipale(
            $partiePrincipale
        );

        $this->assertSame(
            13000,
            (int) $partiePrincipale->utilisateur()
                ->firstOrFail()
                ->meilleur_score
        );
    }

    public function test_restauration_apres_rejeu_perdu(): void
    {
        $partiePrincipale = $this->creerPartiePrincipale();

        $rejeu = $this->demarrerRejeu();

        $questions = $rejeu->questionsPosees()
            ->orderBy('ordre')
            ->limit(3)
            ->get();

        foreach ($questions as $question) {
            $this->postJson(
                "/api/parties/{$rejeu->id}/repondre",
                [
                    'question_posee_id' => $question->id,
                    'reponse' => 'REPONSE_INCORRECTE_TEST',
                ]
            )->assertOk();
        }

        $this->assertSame(
            'perdue',
            $rejeu->refresh()->statut
        );

        $this->verifierRestaurationPartiePrincipale(
            $partiePrincipale
        );

        $this->assertSame(
            11000,
            (int) $partiePrincipale->utilisateur()
                ->firstOrFail()
                ->meilleur_score
        );
    }

    public function test_restauration_apres_rejeu_abandonne(): void
    {
        $partiePrincipale = $this->creerPartiePrincipale();

        $rejeu = $this->demarrerRejeu();

        $this->patchJson(
            "/api/parties/{$rejeu->id}/abandonner"
        )->assertOk();

        $this->assertSame(
            'abandonnee',
            $rejeu->refresh()->statut
        );

        $this->verifierRestaurationPartiePrincipale(
            $partiePrincipale
        );
    }

    public function test_confirmation_obligatoire_pendant_un_niveau(): void
    {
        $partiePrincipale = $this->creerPartiePrincipale();

        $partiePrincipale->update([
            'statut' => 'en_cours',
            'bonnes_reponses_niveau' => 2,
        ]);

        $this->postJson('/api/parties/demarrer', [
            'role' => 'front',
            'numero_niveau' => 1,
            'est_rejeu' => true,
        ])
            ->assertStatus(409)
            ->assertJsonPath('confirmation_requise', true);

        $this->assertSame(
            'en_cours',
            $partiePrincipale->refresh()->statut
        );

        $this->assertSame(
            2,
            (int) $partiePrincipale->bonnes_reponses_niveau
        );

        $this->assertSame(
            11000,
            (int) $partiePrincipale->utilisateur()
                ->firstOrFail()
                ->meilleur_score
        );

    }

    public function test_rejeu_interdit_ne_suspend_pas_la_partie(): void
    {
        $partiePrincipale = $this->creerPartiePrincipale();

        $this->postJson('/api/parties/demarrer', [
            'role' => 'front',
            'numero_niveau' => 6,
            'est_rejeu' => true,
        ])->assertForbidden();

        $this->verifierRestaurationPartiePrincipale(
            $partiePrincipale
        );
    }

    private function creerPartiePrincipale(): Partie
    {
        $joueur = Utilisateur::factory()->create([
            'meilleur_score' => 11000,
        ]);

        $themes = Theme::query()
            ->orderBy('numero_niveau')
            ->get();

        foreach ($themes as $theme) {
            $numeroNiveau = (int) $theme->numero_niveau;

            $joueur->progressionsNiveaux()->create([
                'theme_id' => $theme->id,
                'meilleur_score' => match ($numeroNiveau) {
                    1 => 5000,
                    2 => 6000,
                    default => 0,
                },
                'est_deverrouille' => $numeroNiveau <= 3,
                'reussi_le' => $numeroNiveau <= 2
                    ? now()
                    : null,
            ]);
        }

        Sanctum::actingAs($joueur, ['access']);

        return $joueur->parties()->create([
            'role' => 'mobile',
            'niveau_actuel' => 2,
            'erreurs_niveau' => 1,
            'bonnes_reponses_niveau' => 6,
            'jokers_restants' => 0,
            'score_total' => 11000,
            'questions_correctes_total' => 11,
            'statut' => 'niveau_reussi',
            'est_rejeu' => false,
        ]);
    }

    private function demarrerRejeu(): Partie
    {
        $reponse = $this->postJson(
            '/api/parties/demarrer',
            [
                'role' => 'front',
                'numero_niveau' => 1,
                'est_rejeu' => true,
            ]
        )->assertCreated();

        return Partie::findOrFail(
            $reponse->json('partie.id')
        );
    }

    private function verifierRestaurationPartiePrincipale(
        Partie $partiePrincipale
    ): void {
        $partiePrincipale->refresh();

        $this->assertSame(
            'niveau_reussi',
            $partiePrincipale->statut
        );

        $this->assertSame(2, (int) $partiePrincipale->niveau_actuel);
        $this->assertSame(11000, (int) $partiePrincipale->score_total);
        $this->assertSame('mobile', $partiePrincipale->role);
        $this->assertNull($partiePrincipale->date_fin);

        $this->getJson('/api/parties/actuelle')
            ->assertOk()
            ->assertJsonPath('partie.id', $partiePrincipale->id)
            ->assertJsonPath('action_attendue', 'continuer');
    }
}
