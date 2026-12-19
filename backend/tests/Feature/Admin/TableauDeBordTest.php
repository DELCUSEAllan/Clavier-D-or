<?php

namespace Tests\Feature\Admin;

use App\Models\Utilisateur;
use App\Services\Admin\TableauDeBordService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TableauDeBordTest extends TestCase
{
    use RefreshDatabase;

    private const ROUTE_TABLEAU_DE_BORD =
        '/api/admin/tableau-de-bord';

    public function test_visiteur_non_connecte_ne_peut_pas_acceder_au_tableau_de_bord(): void
    {
        $this->getJson(self::ROUTE_TABLEAU_DE_BORD)
            ->assertUnauthorized();
    }

    public function test_joueur_ne_peut_pas_acceder_au_tableau_de_bord(): void
    {
        $joueur = Utilisateur::factory()->create([
            'est_admin' => false,
        ]);

        Sanctum::actingAs($joueur, ['access']);

        $this->getJson(self::ROUTE_TABLEAU_DE_BORD)
            ->assertForbidden();
    }

    public function test_administrateur_peut_consulter_le_tableau_de_bord(): void
    {
        $this->connecterAdministrateur();

        $this->getJson(self::ROUTE_TABLEAU_DE_BORD)
            ->assertOk()
            ->assertJsonStructure([
                'message',
                'statistiques' => [
                    'joueurs',
                    'administrateurs',
                    'questions',
                    'parties',
                    'parties_en_cours',
                    'victoires',
                    'defaites',
                    'rejeux',
                ],
            ]);
    }

    public function test_jeton_de_renouvellement_ne_permet_pas_acces_au_tableau_de_bord(): void
    {
        $administrateur = Utilisateur::factory()->create([
            'est_admin' => true,
        ]);

        Sanctum::actingAs($administrateur, ['refresh']);

        $this->getJson(self::ROUTE_TABLEAU_DE_BORD)
            ->assertForbidden();
    }

    public function test_nombre_de_joueurs_et_administrateurs_est_correct(): void
    {
        $this->connecterAdministrateur();

        Utilisateur::factory()->count(5)->create([
            'est_admin' => false,
        ]);

        Utilisateur::factory()->count(2)->create([
            'est_admin' => true,
        ]);

        $this->getJson(self::ROUTE_TABLEAU_DE_BORD)
            ->assertOk()
            ->assertJsonPath('statistiques.joueurs', 5)
            ->assertJsonPath('statistiques.administrateurs', 3);
    }

    public function test_statistiques_des_parties_classiques_sont_correctes(): void
    {
        $this->connecterAdministrateur();

        $joueur = Utilisateur::factory()->create();

        $this->creerPartiePourStatistiques($joueur, 'gagnee');
        $this->creerPartiePourStatistiques($joueur, 'perdue');
        $this->creerPartiePourStatistiques($joueur, 'perdue');
        $this->creerPartiePourStatistiques($joueur, 'abandonnee');
        $this->creerPartiePourStatistiques($joueur, 'en_cours');

        $this->getJson(self::ROUTE_TABLEAU_DE_BORD)
            ->assertOk()
            ->assertJsonPath('statistiques.parties', 5)
            ->assertJsonPath('statistiques.parties_en_cours', 1)
            ->assertJsonPath('statistiques.victoires', 1)
            ->assertJsonPath('statistiques.defaites', 2)
            ->assertJsonPath('statistiques.rejeux', 0);
    }

    public function test_rejeux_sont_comptabilises_separement_des_parties_classiques(): void
    {
        $this->connecterAdministrateur();

        $joueur = Utilisateur::factory()->create();

        $this->creerPartiePourStatistiques(
            $joueur,
            'rejeu_reussi',
            estRejeu: true
        );

        $this->creerPartiePourStatistiques(
            $joueur,
            'perdue',
            estRejeu: true
        );

        $this->creerPartiePourStatistiques(
            $joueur,
            'en_cours',
            estRejeu: true
        );

        $this->getJson(self::ROUTE_TABLEAU_DE_BORD)
            ->assertOk()
            ->assertJsonPath('statistiques.parties', 0)
            ->assertJsonPath('statistiques.parties_en_cours', 0)
            ->assertJsonPath('statistiques.victoires', 0)
            ->assertJsonPath('statistiques.defaites', 0)
            ->assertJsonPath('statistiques.rejeux', 3);
    }

    public function test_niveau_reussi_reste_une_partie_active(): void
    {
        $this->connecterAdministrateur();

        $joueur = Utilisateur::factory()->create();

        $this->creerPartiePourStatistiques(
            $joueur,
            'niveau_reussi'
        );

        $this->getJson(self::ROUTE_TABLEAU_DE_BORD)
            ->assertOk()
            ->assertJsonPath('statistiques.parties', 1)
            ->assertJsonPath('statistiques.parties_en_cours', 1)
            ->assertJsonPath('statistiques.victoires', 0);
    }

    public function test_calcul_des_statistiques_execute_trois_requetes_sql(): void
    {
        $service = app(TableauDeBordService::class);

        DB::flushQueryLog();
        DB::enableQueryLog();

        try {
            $service->recupererStatistiquesTableauDeBord();

            $requetesExecutees = DB::getQueryLog();

            $this->assertCount(3, $requetesExecutees);
        } finally {
            DB::disableQueryLog();
            DB::flushQueryLog();
        }
    }

    private function connecterAdministrateur(): void
    {
        $administrateur = Utilisateur::factory()->create([
            'est_admin' => true,
        ]);

        Sanctum::actingAs($administrateur, ['access']);
    }

    private function creerPartiePourStatistiques(
        Utilisateur $joueur,
        string $statut,
        bool $estRejeu = false
    ): void {
        $partieActive = in_array(
            $statut,
            ['en_cours', 'niveau_reussi'],
            true
        );

        $joueur->parties()->create([
            'role' => 'mobile',
            'niveau_actuel' => $statut === 'gagnee' ? 6 : 1,
            'statut' => $statut,
            'est_rejeu' => $estRejeu,
            'date_fin' => $partieActive ? null : now(),
        ]);
    }
}
