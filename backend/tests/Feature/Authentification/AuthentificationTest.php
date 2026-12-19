<?php

namespace Tests\Feature\Authentification;

use App\Models\Theme;
use App\Models\Utilisateur;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthentificationTest extends TestCase
{
    use RefreshDatabase;

    public function test_connexion_cree_deux_jetons(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $reponse = $this->postJson('/api/connexion', [
            'email' => $utilisateur->email,
            'mot_de_passe' => 'password',
        ]);

        $reponse
            ->assertOk()
            ->assertJsonPath(
                'utilisateur.id',
                $utilisateur->id
            )
            ->assertJsonStructure([
                'authentification' => [
                    'type',
                    'jeton_acces',
                    'jeton_actualisation',
                    'expiration_acces',
                    'expiration_actualisation',
                ],
            ]);

        $jetons = $utilisateur->tokens()->get();

        $this->assertCount(2, $jetons);

        $this->assertTrue(
            $jetons->contains(
                fn ($jeton): bool =>
                    str_starts_with(
                        $jeton->name,
                        'access:'
                    )
                    && in_array(
                        'access',
                        $jeton->abilities ?? [],
                        true
                    )
                    && $jeton->expires_at !== null
            )
        );

        $this->assertTrue(
            $jetons->contains(fn ($jeton): bool =>str_starts_with(
                        $jeton->name,
                        'refresh:'
                    )
                    && in_array(
                        'refresh',
                        $jeton->abilities ?? [],
                        true
                    )
                    && $jeton->expires_at !== null
            )
        );
    }

    public function test_visiteur_refuse_sur_profil(): void
    {
        $this->getJson('/api/utilisateur')
            ->assertUnauthorized();
    }

    public function test_acces_autorise_sur_profil(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        Sanctum::actingAs(
            $utilisateur,
            ['access']
        );

        $this->getJson('/api/utilisateur')
            ->assertOk()
            ->assertJsonPath(
                'utilisateur.id',
                $utilisateur->id
            );
    }

    public function test_refresh_refuse_sur_profil(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        Sanctum::actingAs(
            $utilisateur,
            ['refresh']
        );

        $this->getJson('/api/utilisateur')
            ->assertForbidden();
    }

    public function test_inscription_cree_un_utilisateur_et_ses_progressions(): void
    {
        $this->seed();

        $reponse = $this->postJson('/api/inscription', [
            'pseudo' => 'NouveauJoueur',
            'email' => 'nouveau@example.com',
            'mot_de_passe' => 'MotDePasse123!',
            'mot_de_passe_confirmation' => 'MotDePasse123!',
        ]);

        $reponse
            ->assertCreated()
            ->assertJsonPath('utilisateur.pseudo', 'NouveauJoueur')
            ->assertJsonStructure([
                'authentification' => [
                    'jeton_acces',
                    'jeton_actualisation',
                ],
            ]);

        $utilisateur = Utilisateur::where(
            'email',
            'nouveau@example.com'
        )->firstOrFail();

        $this->assertSame(
            6,
            $utilisateur->progressionsNiveaux()->count()
        );

        $this->assertSame(
            1,
            $utilisateur->progressionsNiveaux()
                ->where('est_deverrouille', true)
                ->count()
        );

        $premierTheme = Theme::where('numero_niveau', 1)
            ->firstOrFail();

        $this->assertDatabaseHas('progression_niveaux', [
            'utilisateur_id' => $utilisateur->id,
            'theme_id' => $premierTheme->id,
            'est_deverrouille' => true,
        ]);
    }

    public function test_mot_de_passe_est_hache_apres_inscription(): void
    {
        $this->postJson('/api/inscription', [
            'pseudo' => 'JoueurTest',
            'email' => 'joueur@example.com',
            'mot_de_passe' => 'MotDePasse123!',
            'mot_de_passe_confirmation' => 'MotDePasse123!',
        ])->assertCreated();

        $utilisateur = Utilisateur::where(
            'email',
            'joueur@example.com'
        )->firstOrFail();

        $this->assertTrue(
            Hash::check('MotDePasse123!', $utilisateur->mot_de_passe)
        );

        $this->assertNotSame(
            'MotDePasse123!',
            $utilisateur->mot_de_passe
        );
    }

    public function test_inscription_refuse_une_adresse_email_deja_utilisee(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $this->postJson('/api/inscription', [
            'pseudo' => 'NouveauJoueur',
            'email' => $utilisateur->email,
            'mot_de_passe' => 'MotDePasse123!',
            'mot_de_passe_confirmation' => 'MotDePasse123!',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }

    public function test_inscription_refuse_un_pseudo_deja_utilise(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $this->postJson('/api/inscription', [
            'pseudo' => $utilisateur->pseudo,
            'email' => 'nouveau@example.com',
            'mot_de_passe' => 'MotDePasse123!',
            'mot_de_passe_confirmation' => 'MotDePasse123!',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['pseudo']);
    }

    public function test_inscription_refuse_des_mots_de_passe_differents(): void
    {
        $this->postJson('/api/inscription', [
            'pseudo' => 'JoueurTest',
            'email' => 'joueur@example.com',
            'mot_de_passe' => 'MotDePasse123!',
            'mot_de_passe_confirmation' => 'AutreMotDePasse',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['mot_de_passe']);
    }

    public function test_connexion_refuse_un_mot_de_passe_incorrect(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $this->postJson('/api/connexion', [
            'email' => $utilisateur->email,
            'mot_de_passe' => 'MauvaisMotDePasse',
        ])
            ->assertUnprocessable()
            ->assertJsonPath(
                'message',
                'Adresse email ou mot de passe incorrect.'
            );

        $this->assertSame(0, $utilisateur->tokens()->count());
    }

    public function test_connexion_refuse_un_utilisateur_inexistant(): void
    {
        $this->postJson('/api/connexion', [
            'email' => 'inexistant@example.com',
            'mot_de_passe' => 'MotDePasse123!',
        ])
            ->assertUnprocessable()
            ->assertJsonPath(
                'message',
                'Adresse email ou mot de passe incorrect.'
            );
    }

    public function test_connexion_refuse_une_adresse_email_invalide(): void
    {
        $this->postJson('/api/connexion', [
            'email' => 'adresse-invalide',
            'mot_de_passe' => 'MotDePasse123!',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }

    public function test_demande_de_reinitialisation_envoie_une_notification(): void
    {
        Notification::fake();

        $utilisateur = Utilisateur::factory()->create();

        $this->postJson('/api/mot-de-passe/oublie', [
            'email' => $utilisateur->email,
        ])->assertOk();

        Notification::assertSentTo(
            $utilisateur,
            ResetPassword::class
        );
    }

    public function test_demande_de_reinitialisation_ne_revele_pas_un_compte_inexistant(): void
    {
        Notification::fake();

        $this->postJson('/api/mot-de-passe/oublie', [
            'email' => 'inexistant@example.com',
        ])
            ->assertOk()
            ->assertJsonPath(
                'message',
                'Si un compte correspond à cette adresse, tu recevras un lien de réinitialisation.'
            );

        Notification::assertNothingSent();
    }
}
