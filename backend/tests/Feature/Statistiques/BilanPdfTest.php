<?php

namespace Tests\Feature\Statistiques;

use App\Models\Utilisateur;
use App\Services\Statistiques\BilanPdfService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BilanPdfTest extends TestCase
{
    use RefreshDatabase;

    public function test_visiteur_non_connecte_ne_peut_pas_telecharger_le_bilan(): void
    {
        $this->getJson('/api/bilan/pdf')
            ->assertUnauthorized();
    }

    public function test_utilisateur_connecte_peut_telecharger_son_bilan_pdf(): void
    {
        $utilisateur = Utilisateur::factory()->create([
            'pseudo' => 'JoueurTest',
        ]);

        Sanctum::actingAs($utilisateur, ['access']);

        $reponse = $this->get('/api/bilan/pdf');

        $reponse
            ->assertOk()
            ->assertHeader('Content-Type', 'application/pdf')
            ->assertDownload('bilan-clavier-dor-joueurtest.pdf');

        $this->assertStringStartsWith(
            '%PDF-',
            $reponse->getContent()
        );
    }

    public function test_jeton_de_renouvellement_ne_permet_pas_de_telecharger_le_bilan(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        Sanctum::actingAs($utilisateur, ['refresh']);

        $this->getJson('/api/bilan/pdf')
            ->assertForbidden();
    }

    public function test_bilan_sans_partie_retourne_des_statistiques_vides(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $donneesBilan = $this->recupererDonneesBilan($utilisateur);

        $this->assertSame(
            0,
            $donneesBilan['statistiques']['nombre_parties']
        );

        $this->assertSame(
            0,
            $donneesBilan['statistiques']['victoires']
        );

        $this->assertSame(
            0,
            $donneesBilan['statistiques']['defaites']
        );

        $this->assertFalse($donneesBilan['tropheePlatine']);
        $this->assertFalse($donneesBilan['historiqueTronque']);
        $this->assertCount(0, $donneesBilan['parties']);
    }

    public function test_bilan_exclut_les_rejeux_et_les_parties_abandonnees(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $this->creerPartieTerminee($utilisateur, 'perdue', 3000);
        $this->creerPartieTerminee($utilisateur, 'gagnee', 45000);
        $this->creerPartieTerminee($utilisateur, 'abandonnee', 2000);

        $this->creerPartieTerminee(
            $utilisateur,
            'rejeu_reussi',
            7000,
            estRejeu: true
        );

        $this->creerPartieTerminee(
            $utilisateur,
            'perdue',
            4000,
            estRejeu: true
        );

        $donneesBilan = $this->recupererDonneesBilan($utilisateur);

        $statistiques = $donneesBilan['statistiques'];

        $this->assertSame(2, $statistiques['nombre_parties']);
        $this->assertSame(1, $statistiques['victoires']);
        $this->assertSame(1, $statistiques['defaites']);
        $this->assertSame(45000, $statistiques['meilleur_score_partie']);

        $this->assertCount(2, $donneesBilan['parties']);
    }

    public function test_historique_du_bilan_est_limite_a_cinquante_parties(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        for ($numeroPartie = 1; $numeroPartie <= 55; $numeroPartie++) {
            $this->creerPartieTerminee(
                $utilisateur,
                'perdue',
                3000
            );
        }

        $donneesBilan = $this->recupererDonneesBilan($utilisateur);

        $this->assertCount(50, $donneesBilan['parties']);
        $this->assertTrue($donneesBilan['historiqueTronque']);

        $this->assertSame(
            55,
            $donneesBilan['statistiques']['nombre_parties']
        );
    }

    public function test_bilan_ne_contient_pas_les_parties_des_autres_utilisateurs(): void
    {
        $utilisateur = Utilisateur::factory()->create();
        $autreUtilisateur = Utilisateur::factory()->create();

        $this->creerPartieTerminee(
            $autreUtilisateur,
            'gagnee',
            55000
        );

        $donneesBilan = $this->recupererDonneesBilan($utilisateur);

        $this->assertCount(0, $donneesBilan['parties']);

        $this->assertSame(
            0,
            $donneesBilan['statistiques']['nombre_parties']
        );
    }

    private function recupererDonneesBilan(
        Utilisateur $utilisateur
    ): array
    {
        return app(BilanPdfService::class)
            ->preparerDonneesBilanUtilisateur($utilisateur);
    }

    private function creerPartieTerminee(
        Utilisateur $utilisateur,
        string      $statut,
        int         $scoreTotal,
        bool        $estRejeu = false
    ): void
    {
        $utilisateur->parties()->create([
            'role' => 'mobile',
            'niveau_actuel' => $statut === 'gagnee' ? 6 : 1,
            'score_total' => $scoreTotal,
            'statut' => $statut,
            'est_rejeu' => $estRejeu,
            'date_fin' => now(),
        ]);
    }
}
