<?php

namespace Tests\Feature\Admin;

use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class UtilisateurAdminTest extends TestCase
{
    use RefreshDatabase;

    private function creerAdministrateurConnecte(): Utilisateur
    {
        $administrateur = Utilisateur::factory()->create([
            'est_admin' => true,
        ]);

        Sanctum::actingAs($administrateur, ['access']);

        return $administrateur;
    }

    public function test_administrateur_ne_peut_pas_supprimer_son_compte(): void
    {
        $administrateur = $this->creerAdministrateurConnecte();

        Utilisateur::factory()->create([
            'est_admin' => true,
        ]);

        $this->deleteJson(
            "/api/admin/utilisateurs/{$administrateur->id}"
        )->assertForbidden();

        $this->assertModelExists($administrateur);
    }

    public function test_dernier_administrateur_ne_peut_pas_etre_retrograde(): void
    {
        $administrateur = $this->creerAdministrateurConnecte();

        $this->patchJson(
            "/api/admin/utilisateurs/{$administrateur->id}",
            ['est_admin' => false]
        )->assertStatus(409);

        $this->assertTrue($administrateur->refresh()->est_admin);
    }

    public function test_administrateur_peut_supprimer_un_joueur(): void
    {
        $this->creerAdministrateurConnecte();

        $joueur = Utilisateur::factory()->create([
            'est_admin' => false,
        ]);

        $this->deleteJson(
            "/api/admin/utilisateurs/{$joueur->id}"
        )->assertOk();

        $this->assertModelMissing($joueur);
    }

    public function test_administrateur_peut_supprimer_un_autre_administrateur(): void
    {
        $administrateur = $this->creerAdministrateurConnecte();

        $autreAdministrateur = Utilisateur::factory()->create([
            'est_admin' => true,
        ]);

        $this->deleteJson(
            "/api/admin/utilisateurs/{$autreAdministrateur->id}"
        )->assertOk();

        $this->assertModelMissing($autreAdministrateur);
        $this->assertModelExists($administrateur);
    }

    public function test_administrateur_peut_promouvoir_un_joueur(): void
    {
        $this->creerAdministrateurConnecte();

        $joueur = Utilisateur::factory()->create([
            'est_admin' => false,
        ]);

        $this->patchJson(
            "/api/admin/utilisateurs/{$joueur->id}",
            ['est_admin' => true]
        )->assertOk();

        $this->assertTrue($joueur->refresh()->est_admin);
    }

    public function test_administrateur_peut_retrograder_un_autre_administrateur(): void
    {
        $this->creerAdministrateurConnecte();

        $autreAdministrateur = Utilisateur::factory()->create([
            'est_admin' => true,
        ]);

        $this->patchJson(
            "/api/admin/utilisateurs/{$autreAdministrateur->id}",
            ['est_admin' => false]
        )->assertOk();

        $this->assertFalse(
            $autreAdministrateur->refresh()->est_admin
        );
    }

    public function test_dernier_administrateur_peut_modifier_son_pseudo(): void
    {
        $administrateur = $this->creerAdministrateurConnecte();

        $this->patchJson(
            "/api/admin/utilisateurs/{$administrateur->id}",
            ['pseudo' => 'NouveauPseudo']
        )->assertOk();

        $this->assertSame(
            'NouveauPseudo',
            $administrateur->refresh()->pseudo
        );

        $this->assertTrue($administrateur->est_admin);
    }

    public function test_joueur_ne_peut_pas_se_promouvoir_administrateur(): void
    {
        $joueur = Utilisateur::factory()->create([
            'est_admin' => false,
        ]);

        Sanctum::actingAs($joueur, ['access']);

        $this->patchJson(
            "/api/admin/utilisateurs/{$joueur->id}",
            ['est_admin' => true]
        )->assertForbidden();

        $this->assertFalse($joueur->refresh()->est_admin);
    }

    public function test_joueur_ne_peut_pas_supprimer_un_utilisateur(): void
    {
        $joueur = Utilisateur::factory()->create([
            'est_admin' => false,
        ]);

        $autreJoueur = Utilisateur::factory()->create([
            'est_admin' => false,
        ]);

        Sanctum::actingAs($joueur, ['access']);

        $this->deleteJson(
            "/api/admin/utilisateurs/{$autreJoueur->id}"
        )->assertForbidden();

        $this->assertModelExists($autreJoueur);
    }
}
