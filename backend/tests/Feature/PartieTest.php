<?php

namespace Tests\Feature;

use App\Models\Partie;
use App\Models\Theme;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PartieTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed();
    }

    public function test_demarrage_et_partie_unique(): void
    {
        $joueur = $this->creerJoueur();

        $partie = $this->demarrerPartie($joueur);

        $this->assertSame(
            7,
            $partie->questionsPosees()->count()
        );

        $this->postJson('/api/parties/demarrer', [
            'role' => 'front',
            'numero_niveau' => 1,
        ])->assertStatus(409);

        $this->assertDatabaseCount('parties', 1);
    }

    public function test_abandon_permet_nouvelle_partie(): void
    {
        $joueur = $this->creerJoueur();

        $partie = $this->demarrerPartie($joueur);

        $this->patchJson(
            "/api/parties/{$partie->id}/abandonner"
        )->assertOk();

        $partie->refresh();

        $this->assertSame(
            'abandonnee',
            $partie->statut
        );

        $this->assertNotNull($partie->date_fin);

        $this->postJson('/api/parties/demarrer', [
            'role' => 'mobile',
            'numero_niveau' => 1,
        ])->assertCreated();

        $this->assertDatabaseCount('parties', 2);
    }

    public function test_double_reponse_refusee(): void
    {
        $joueur = $this->creerJoueur();

        $partie = $this->demarrerPartie($joueur);

        $questionPosee = $partie
            ->questionsPosees()
            ->with('question')
            ->orderBy('ordre')
            ->firstOrFail();

        $corps = [
            'question_posee_id' => $questionPosee->id,
            'reponse' =>
                $questionPosee->question->reponse_correcte,
        ];

        $this->postJson(
            "/api/parties/{$partie->id}/repondre",
            $corps
        )
            ->assertOk()
            ->assertJsonPath('points_gagnes', 1000)
            ->assertJsonPath('score_total', 1000);

        $this->postJson(
            "/api/parties/{$partie->id}/repondre",
            $corps
        )->assertStatus(422);

        $partie->refresh();
        $questionPosee->refresh();

        $this->assertSame(1000, $partie->score_total);
        $this->assertSame(
            1,
            $partie->questions_correctes_total
        );
        $this->assertTrue($questionPosee->est_correcte);
    }

    public function test_niveau_parfait_met_a_jour_score(): void
    {
        $joueur = $this->creerJoueur();

        $partie = $this->demarrerPartie($joueur);

        $questionsPosees = $partie
            ->questionsPosees()
            ->with('question')
            ->orderBy('ordre')
            ->get();

        foreach ($questionsPosees as $questionPosee) {
            $this->postJson(
                "/api/parties/{$partie->id}/repondre",
                [
                    'question_posee_id' =>
                        $questionPosee->id,
                    'reponse' =>
                        $questionPosee
                            ->question
                            ->reponse_correcte,
                ]
            )->assertOk();
        }

        $partie->refresh();
        $joueur->refresh();

        $this->assertSame(
            'niveau_reussi',
            $partie->statut
        );

        $this->assertSame(7000, $partie->score_total);
        $this->assertSame(7000, $joueur->meilleur_score);

        $themeUn = Theme::query()
            ->where('numero_niveau', 1)
            ->firstOrFail();

        $themeDeux = Theme::query()
            ->where('numero_niveau', 2)
            ->firstOrFail();

        $progression = $joueur
            ->progressionsNiveaux()
            ->where('theme_id', $themeUn->id)
            ->firstOrFail();

        $this->assertSame(
            7000,
            $progression->meilleur_score
        );

        $this->assertNotNull($progression->reussi_le);

        $this->assertDatabaseHas(
            'progression_niveaux',
            [
                'utilisateur_id' => $joueur->id,
                'theme_id' => $themeDeux->id,
                'est_deverrouille' => true,
            ]
        );
    }

    public function test_double_utilisation_joker_refusee(): void
    {
        $joueur = $this->creerJoueur();
        $partie = $this->demarrerPartie($joueur, 'back');

        $partie->jokers_restants = 2;
        $partie->save();

        $questionPosee = $partie->questionsPosees()
            ->orderBy('ordre')
            ->firstOrFail();

        $corps = [
            'question_posee_id' => $questionPosee->id,
        ];

        $this->postJson(
            "/api/parties/{$partie->id}/joker",
            $corps
        )
            ->assertOk()
            ->assertJsonPath('protection_active', true)
            ->assertJsonPath('jokers_restants', 1);

        $this->postJson(
            "/api/parties/{$partie->id}/joker",
            $corps
        )
            ->assertStatus(422)
            ->assertJsonPath(
                'message',
                'Un joker a déjà été utilisé sur cette question.'
            );

        $partie->refresh();

        $this->assertSame(1, $partie->jokers_restants);
    }

    public function test_utilisation_joker_mobile(): void
    {
        $joueur = $this->creerJoueur();
        $partie = $this->demarrerPartie($joueur, 'mobile');

        $questionPosee = $partie->questionsPosees()
            ->orderBy('ordre')
            ->firstOrFail();

        $premiereLettre = mb_strtoupper(
            mb_substr(
                trim($questionPosee->contenu_fige['reponse_correcte']),
                0,
                1
            )
        );

        $this->postJson("/api/parties/{$partie->id}/joker", [
            'question_posee_id' => $questionPosee->id,
        ])
            ->assertOk()
            ->assertJsonPath('premiere_lettre', $premiereLettre)
            ->assertJsonPath('jokers_restants', 0);

        $partie->refresh();
        $questionPosee->refresh();

        $this->assertSame(0, $partie->jokers_restants);
        $this->assertTrue($questionPosee->joker_utilise);
    }

    public function test_joker_refuse_si_compteur_a_zero(): void
    {
        $joueur = $this->creerJoueur();
        $partie = $this->demarrerPartie($joueur, 'mobile');

        $partie->jokers_restants = 0;
        $partie->save();

        $questionPosee = $partie->questionsPosees()
            ->orderBy('ordre')
            ->firstOrFail();

        $this->postJson("/api/parties/{$partie->id}/joker", [
            'question_posee_id' => $questionPosee->id,
        ])
            ->assertStatus(422)
            ->assertJsonPath(
                'message',
                'Vous n’avez plus de joker disponible.'
            );

        $partie->refresh();
        $questionPosee->refresh();

        $this->assertSame(0, $partie->jokers_restants);
        $this->assertFalse($questionPosee->joker_utilise);
    }

    public function test_joker_refuse_sur_ancienne_question(): void
    {
        $joueur = $this->creerJoueur();
        $partie = $this->demarrerPartie($joueur, 'front');

        $questionPosee = $partie->questionsPosees()
            ->orderBy('ordre')
            ->firstOrFail();

        $this->postJson("/api/parties/{$partie->id}/repondre", [
            'question_posee_id' => $questionPosee->id,
            'reponse' => $questionPosee->contenu_fige['reponse_correcte'],
        ])->assertOk();

        $this->postJson("/api/parties/{$partie->id}/joker", [
            'question_posee_id' => $questionPosee->id,
        ])
            ->assertStatus(409)
            ->assertJsonPath(
                'message',
                'Cette question n’est plus la question actuelle.'
            );

        $partie->refresh();

        $this->assertSame(1, $partie->jokers_restants);
        $this->assertSame(7, $partie->questionsPosees()->count());
    }

    public function test_numerotation_independante_ordre_questions(): void
    {
        $joueur = $this->creerJoueur();
        $partie = $this->demarrerPartie($joueur, 'mobile');

        $url = "/api/parties/{$partie->id}/question-suivante";

        $this->getJson($url)
            ->assertOk()
            ->assertJsonPath('numero_question', 1);

        $questionPosee = $partie->questionsPosees()
            ->orderBy('ordre')
            ->firstOrFail();

        $this->postJson("/api/parties/{$partie->id}/repondre", [
            'question_posee_id' => $questionPosee->id,
            'reponse' => $questionPosee->contenu_fige['reponse_correcte'],
        ])->assertOk();

        $this->getJson($url)
            ->assertOk()
            ->assertJsonPath('numero_question', 2);

        $questionSuivante = $partie->questionsPosees()
            ->whereNull('est_correcte')
            ->orderBy('ordre')
            ->firstOrFail();

        $this->postJson("/api/parties/{$partie->id}/repondre", [
            'question_posee_id' => $questionSuivante->id,
            'reponse' => $questionSuivante->contenu_fige['reponse_fausse_1'],
        ])->assertOk();

        $this->getJson($url)
            ->assertOk()
            ->assertJsonPath('numero_question', 3);

        $partie->questionsPosees()
            ->whereNull('est_correcte')
            ->increment('ordre', 10);

        $this->getJson($url)
            ->assertOk()
            ->assertJsonPath('numero_question', 3);
    }

    public function test_demarrage_automatique_niveau_un(): void
    {
        $this->creerJoueur();

        $this->postJson('/api/parties/demarrer', [
            'role' => 'mobile',
        ])
            ->assertCreated()
            ->assertJsonPath('partie.niveau_actuel', 1)
            ->assertJsonPath('nombre_questions', 7);
    }

    public function test_reprise_automatique_niveau_trois(): void
    {
        $joueur = $this->creerJoueur();

        foreach ([1, 2] as $numero) {
            $theme = Theme::query()
                ->where('numero_niveau', $numero)
                ->firstOrFail();

            $joueur->progressionsNiveaux()
                ->where('theme_id', $theme->id)
                ->update([
                    'est_deverrouille' => true,
                    'meilleur_score' => 7000,
                    'reussi_le' => now(),
                ]);
        }

        $themeTrois = Theme::query()
            ->where('numero_niveau', 3)
            ->firstOrFail();

        $joueur->progressionsNiveaux()
            ->where('theme_id', $themeTrois->id)
            ->update([
                'est_deverrouille' => true,
                'meilleur_score' => 3000,
            ]);

        $this->postJson('/api/parties/demarrer', [
            'role' => 'mobile',
        ])
            ->assertCreated()
            ->assertJsonPath('partie.niveau_actuel', 3)
            ->assertJsonPath('partie.erreurs_niveau', 0)
            ->assertJsonPath('partie.jokers_restants', 1)
            ->assertJsonPath('partie.score_total', 0)
            ->assertJsonPath('nombre_questions', 7);

        $this->assertDatabaseHas('progression_niveaux', [
            'utilisateur_id' => $joueur->id,
            'theme_id' => $themeTrois->id,
            'meilleur_score' => 3000,
        ]);
    }

    public function test_rejouer_niveau_parfait_refuse(): void
    {
        $joueur = $this->creerJoueur();

        $theme = Theme::query()
            ->where('numero_niveau', 1)
            ->firstOrFail();

        $joueur->progressionsNiveaux()
            ->where('theme_id', $theme->id)
            ->update([
                'meilleur_score' => 7000,
                'reussi_le' => now(),
            ]);

        $this->postJson('/api/parties/demarrer', [
            'role' => 'mobile',
            'numero_niveau' => 1,
        ])->assertForbidden();

        $this->assertDatabaseCount('parties', 0);
    }

    private function creerJoueur(): Utilisateur
    {
        $joueur = Utilisateur::factory()->create();

        Theme::query()
            ->orderBy('numero_niveau')
            ->each(function (Theme $theme) use (
                $joueur
            ): void {
                $joueur
                    ->progressionsNiveaux()
                    ->create([
                        'theme_id' => $theme->id,
                        'meilleur_score' => 0,
                        'est_deverrouille' =>
                            (int)$theme->numero_niveau === 1,
                    ]);
            });

        Sanctum::actingAs($joueur, ['access']);

        return $joueur;
    }

    private function demarrerPartie(
        Utilisateur $joueur,
        string $role = 'front'
    ): Partie {
        $this->postJson('/api/parties/demarrer', [
            'role' => $role,
            'numero_niveau' => 1,
        ])
            ->assertCreated()
            ->assertJsonPath('nombre_questions', 7);

        return $joueur
            ->parties()
            ->latest('id')
            ->firstOrFail();
    }
}
