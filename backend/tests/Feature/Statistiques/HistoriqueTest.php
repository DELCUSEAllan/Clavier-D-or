<?php

namespace Tests\Feature\Statistiques;

use App\Models\Partie;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class HistoriqueTest extends TestCase
{
    use RefreshDatabase;

    public function test_visiteur_non_connecte_ne_peut_pas_consulter_historique(): void
    {
        $this->getJson('/api/historique')
            ->assertUnauthorized();
    }

    public function test_utilisateur_sans_partie_possede_un_historique_vide(): void
    {
        $utilisateur = $this->creerUtilisateurConnecte();

        $this->getJson('/api/historique')
            ->assertOk()
            ->assertJsonCount(0, 'historique')
            ->assertJsonPath('statistiques.nombre_parties', 0)
            ->assertJsonPath('statistiques.victoires', 0)
            ->assertJsonPath('statistiques.defaites', 0)
            ->assertJsonPath('statistiques.meilleur_score_partie', 0);
    }

    public function test_statistiques_des_parties_classiques_sont_correctes(): void
    {
        $utilisateur = $this->creerUtilisateurConnecte();

        $this->creerPartieTerminee($utilisateur, 'gagnee', 45000);
        $this->creerPartieTerminee($utilisateur, 'perdue', 12000);
        $this->creerPartieTerminee($utilisateur, 'abandonnee', 3000);

        $this->getJson('/api/historique')
            ->assertOk()
            ->assertJsonCount(3, 'historique')
            ->assertJsonPath('statistiques.nombre_parties', 3)
            ->assertJsonPath('statistiques.victoires', 1)
            ->assertJsonPath('statistiques.defaites', 1)
            ->assertJsonPath('statistiques.meilleur_score_partie', 45000);
    }

    public function test_rejeux_ne_modifient_pas_les_statistiques_classiques(): void
    {
        $utilisateur = $this->creerUtilisateurConnecte();

        $this->creerPartieTerminee($utilisateur, 'perdue', 3000);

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

        $this->getJson('/api/historique')
            ->assertOk()
            ->assertJsonCount(3, 'historique')
            ->assertJsonPath('statistiques.nombre_parties', 1)
            ->assertJsonPath('statistiques.victoires', 0)
            ->assertJsonPath('statistiques.defaites', 1)
            ->assertJsonPath('statistiques.meilleur_score_partie', 3000);
    }

    public function test_partie_en_cours_absente_de_historique(): void
    {
        $utilisateur = $this->creerUtilisateurConnecte();

        $utilisateur->parties()->create([
            'role' => 'mobile',
            'niveau_actuel' => 1,
            'statut' => 'en_cours',
            'score_total' => 2000,
            'est_rejeu' => false,
        ]);

        $this->getJson('/api/historique')
            ->assertOk()
            ->assertJsonCount(0, 'historique')
            ->assertJsonPath('statistiques.nombre_parties', 0);
    }

    public function test_utilisateur_ne_peut_pas_consulter_les_parties_des_autres(): void
    {
        $this->creerUtilisateurConnecte();

        $autreUtilisateur = Utilisateur::factory()->create();

        $this->creerPartieTerminee(
            $autreUtilisateur,
            'gagnee',
            55000
        );

        $this->getJson('/api/historique')
            ->assertOk()
            ->assertJsonCount(0, 'historique')
            ->assertJsonPath('statistiques.nombre_parties', 0);
    }

    public function test_historique_est_limite_a_vingt_parties_par_page(): void
    {
        $utilisateur = $this->creerUtilisateurConnecte();

        for ($numeroPartie = 1; $numeroPartie <= 25; $numeroPartie++) {
            $this->creerPartieTerminee(
                $utilisateur,
                'perdue',
                3000
            );
        }

        $this->getJson('/api/historique')
            ->assertOk()
            ->assertJsonCount(20, 'historique')
            ->assertJsonPath('pagination.page_actuelle', 1)
            ->assertJsonPath('pagination.derniere_page', 2)
            ->assertJsonPath('pagination.total', 25);

        $this->getJson('/api/historique?page=2')
            ->assertOk()
            ->assertJsonCount(5, 'historique')
            ->assertJsonPath('pagination.page_actuelle', 2);
    }

    private function creerUtilisateurConnecte(): Utilisateur
    {
        $utilisateur = Utilisateur::factory()->create();

        Sanctum::actingAs($utilisateur, ['access']);

        return $utilisateur;
    }

    private function creerPartieTerminee(
        Utilisateur $utilisateur,
        string      $statut,
        int         $scoreTotal,
        bool        $estRejeu = false
    ): Partie
    {
        return $utilisateur->parties()->create([
            'role' => 'mobile',
            'niveau_actuel' => 1,
            'score_total' => $scoreTotal,
            'statut' => $statut,
            'est_rejeu' => $estRejeu,
            'date_fin' => now(),
        ]);
    }
}
