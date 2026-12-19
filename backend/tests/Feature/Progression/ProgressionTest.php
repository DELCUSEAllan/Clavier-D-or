<?php

namespace Tests\Feature\Progression;

use App\Models\Theme;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProgressionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed();
    }

    public function test_visiteur_non_connecte_ne_peut_pas_consulter_la_progression(): void
    {
        $this->getJson('/api/progression')
            ->assertUnauthorized();
    }

    public function test_utilisateur_peut_consulter_sa_progression_initiale(): void
    {
        $utilisateur = $this->creerUtilisateurAvecProgression();

        Sanctum::actingAs($utilisateur, ['access']);

        $this->getJson('/api/progression')
            ->assertOk()
            ->assertJsonPath('score_global', 0)
            ->assertJsonPath('score_maximal', 55000)
            ->assertJsonPath('trophee_platine', false)
            ->assertJsonCount(6, 'progression')
            ->assertJsonPath('progression.0.numero_niveau', 1)
            ->assertJsonPath('progression.0.est_deverrouille', true)
            ->assertJsonPath('progression.1.est_deverrouille', false);
    }

    public function test_trophee_platine_obtenu_avec_tous_les_scores_maximaux(): void
    {
        $utilisateur = $this->creerUtilisateurAvecProgression();

        $utilisateur->progressionsNiveaux()
            ->with('theme')
            ->get()
            ->each(function ($progression): void {
                $progression->update([
                    'meilleur_score' =>
                        $progression->theme->numero_niveau === 6
                            ? 20000
                            : 7000,
                    'est_deverrouille' => true,
                    'reussi_le' => now(),
                ]);
            });

        $utilisateur->meilleur_score = 55000;
        $utilisateur->save();

        Sanctum::actingAs($utilisateur, ['access']);

        $this->getJson('/api/progression')
            ->assertOk()
            ->assertJsonPath('score_global', 55000)
            ->assertJsonPath('trophee_platine', true);
    }

    public function test_trophee_platine_refuse_si_un_niveau_est_imparfait(): void
    {
        $utilisateur = $this->creerUtilisateurAvecProgression();

        $utilisateur->progressionsNiveaux()
            ->with('theme')
            ->get()
            ->each(function ($progression): void {
                $progression->update([
                    'meilleur_score' => match (
                    $progression->theme->numero_niveau
                    ) {
                        1 => 6000,
                        6 => 20000,
                        default => 7000,
                    },
                    'est_deverrouille' => true,
                    'reussi_le' => now(),
                ]);
            });

        $utilisateur->meilleur_score = 54000;
        $utilisateur->save();

        Sanctum::actingAs($utilisateur, ['access']);

        $this->getJson('/api/progression')
            ->assertOk()
            ->assertJsonPath('score_global', 54000)
            ->assertJsonPath('trophee_platine', false);
    }

    public function test_progressions_triees_par_numero_de_niveau(): void
    {
        $utilisateur = $this->creerUtilisateurAvecProgression();

        Sanctum::actingAs($utilisateur, ['access']);

        $reponse = $this->getJson('/api/progression')
            ->assertOk();

        $numerosNiveaux = collect(
            $reponse->json('progression')
        )->pluck('numero_niveau')->all();

        $this->assertSame(
            [1, 2, 3, 4, 5, 6],
            $numerosNiveaux
        );
    }

    private function creerUtilisateurAvecProgression(): Utilisateur
    {
        $utilisateur = Utilisateur::factory()->create();

        Theme::query()
            ->orderBy('numero_niveau')
            ->each(function (Theme $theme) use ($utilisateur): void {
                $utilisateur->progressionsNiveaux()->create([
                    'theme_id' => $theme->id,
                    'meilleur_score' => 0,
                    'est_deverrouille' =>
                        (int)$theme->numero_niveau === 1,
                ]);
            });

        return $utilisateur;
    }
}
