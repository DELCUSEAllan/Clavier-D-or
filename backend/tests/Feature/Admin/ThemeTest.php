<?php

namespace Tests\Feature\Admin;

use App\Models\Theme;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ThemeTest extends TestCase
{
    use RefreshDatabase;

    private function connecterAdministrateur(): Utilisateur
    {
        $administrateur = Utilisateur::factory()->create([
            'est_admin' => true,
        ]);

        Sanctum::actingAs($administrateur, ['access']);

        return $administrateur;
    }

    public function test_suppression_theme_vide_autorisee(): void
    {
        $this->connecterAdministrateur();

        $theme = Theme::create([
            'nom' => 'Algorithmique',
            'numero_niveau' => 1,
        ]);

        $this->deleteJson("/api/admin/themes/{$theme->id}")
            ->assertOk();

        $this->assertDatabaseMissing('themes', [
            'id' => $theme->id,
        ]);
    }

    public function test_suppression_theme_avec_questions_refusee(): void
    {
        $this->connecterAdministrateur();

        $theme = Theme::create([
            'nom' => 'Algorithmique',
            'numero_niveau' => 1,
        ]);

        $question = $theme->questions()->create([
            'intitule' => 'Un algorithme est une suite d’instructions.',
            'type_question' => 'VF',
            'reponse_correcte' => 'Vrai',
            'reponse_fausse_1' => 'Faux',
            'difficulte' => 'facile',
        ]);

        $this->deleteJson("/api/admin/themes/{$theme->id}")
            ->assertStatus(409);

        $this->assertDatabaseHas('themes', [
            'id' => $theme->id,
        ]);

        $this->assertDatabaseHas('questions', [
            'id' => $question->id,
        ]);
    }

    public function test_suppression_theme_avec_progression_refusee(): void
    {
        $joueur = $this->connecterAdministrateur();

        $theme = Theme::create([
            'nom' => 'Algorithmique',
            'numero_niveau' => 1,
        ]);

        $joueur->progressionsNiveaux()->create([
            'theme_id' => $theme->id,
            'meilleur_score' => 5000,
            'est_deverrouille' => true,
        ]);

        $this->deleteJson("/api/admin/themes/{$theme->id}")
            ->assertStatus(409);

        $this->assertDatabaseHas('themes', [
            'id' => $theme->id,
        ]);

        $this->assertDatabaseHas('progression_niveaux', [
            'utilisateur_id' => $joueur->id,
            'theme_id' => $theme->id,
            'meilleur_score' => 5000,
        ]);
    }

    public function test_contraintes_suppression_protegees(): void
    {
        $relations = [
            ['questions', 'theme_id'],
            ['questions_posees', 'question_id'],
            ['progression_niveaux', 'theme_id'],
        ];

        foreach ($relations as [$table, $colonne]) {
            $contrainte = collect(Schema::getForeignKeys($table))
                ->first(
                    fn(array $cle) => $cle['columns'] === [$colonne]
                );

            $this->assertNotNull($contrainte);

            $this->assertSame(
                'restrict',
                strtolower($contrainte['on_delete'])
            );
        }
    }
}
