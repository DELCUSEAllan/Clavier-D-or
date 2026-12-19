<?php

namespace Tests\Feature\Authentification;

use App\Models\Utilisateur;
use App\Services\Authentification\JetonService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\PersonalAccessToken;
use Tests\TestCase;

class JetonTest extends TestCase
{
    use RefreshDatabase;

    private JetonService $jetonService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->jetonService = app(JetonService::class);
    }

    public function test_creation_session_genere_deux_jetons(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $jetons = $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

        $this->assertSame('Bearer', $jetons['type']);
        $this->assertNotEmpty($jetons['jeton_acces']);
        $this->assertNotEmpty($jetons['jeton_actualisation']);
        $this->assertSame(2, $utilisateur->tokens()->count());
    }

    public function test_renouvellement_remplace_les_anciens_jetons(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $anciensJetons = $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

        $nouveauxJetons = $this->jetonService
            ->renouvelerJetonsSessionActuelle(
                $this->associerJetonUtilisateur(
                    $utilisateur,
                    $anciensJetons['jeton_actualisation']
                )
            );

        $this->assertNotNull($nouveauxJetons);

        $this->assertNotSame(
            $anciensJetons['jeton_acces'],
            $nouveauxJetons['jeton_acces']
        );

        $this->assertNotSame(
            $anciensJetons['jeton_actualisation'],
            $nouveauxJetons['jeton_actualisation']
        );

        $this->assertNull(
            PersonalAccessToken::findToken(
                $anciensJetons['jeton_acces']
            )
        );

        $this->assertNull(
            PersonalAccessToken::findToken(
                $anciensJetons['jeton_actualisation']
            )
        );

        $this->assertSame(2, $utilisateur->tokens()->count());
    }

    public function test_jeton_acces_ne_permet_pas_de_renouveler_la_session(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $jetons = $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

        $resultat = $this->jetonService
            ->renouvelerJetonsSessionActuelle(
                $this->associerJetonUtilisateur(
                    $utilisateur,
                    $jetons['jeton_acces']
                )
            );

        $this->assertNull($resultat);
        $this->assertSame(2, $utilisateur->tokens()->count());
    }

    public function test_jeton_actualisation_expire_est_refuse(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $jetons = $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

        $jetonActualisation = PersonalAccessToken::findToken(
            $jetons['jeton_actualisation']
        );

        $jetonActualisation->update([
            'expires_at' => now()->subMinute(),
        ]);

        $utilisateur->withAccessToken($jetonActualisation);

        $resultat = $this->jetonService
            ->renouvelerJetonsSessionActuelle($utilisateur);

        $this->assertNull($resultat);
        $this->assertSame(2, $utilisateur->tokens()->count());
    }

    public function test_ancien_jeton_actualisation_ne_peut_pas_etre_reutilise(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $jetons = $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

        $this->associerJetonUtilisateur(
            $utilisateur,
            $jetons['jeton_actualisation']
        );

        $premierRenouvellement = $this->jetonService
            ->renouvelerJetonsSessionActuelle($utilisateur);

        $secondRenouvellement = $this->jetonService
            ->renouvelerJetonsSessionActuelle($utilisateur);

        $this->assertNotNull($premierRenouvellement);
        $this->assertNull($secondRenouvellement);
        $this->assertSame(2, $utilisateur->tokens()->count());
    }

    public function test_deconnexion_supprime_les_deux_jetons_de_la_session(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $jetons = $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

        $this->associerJetonUtilisateur(
            $utilisateur,
            $jetons['jeton_acces']
        );

        $this->jetonService
            ->revoquerJetonsSessionActuelle($utilisateur);

        $this->assertSame(0, $utilisateur->tokens()->count());
    }

    public function test_deconnexion_conserve_les_autres_sessions(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $sessionTelephone = $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

        $sessionOrdinateur = $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

        $this->associerJetonUtilisateur(
            $utilisateur,
            $sessionTelephone['jeton_acces']
        );

        $this->jetonService
            ->revoquerJetonsSessionActuelle($utilisateur);

        $this->assertSame(2, $utilisateur->tokens()->count());

        $this->assertNotNull(
            PersonalAccessToken::findToken(
                $sessionOrdinateur['jeton_acces']
            )
        );

        $this->assertNotNull(
            PersonalAccessToken::findToken(
                $sessionOrdinateur['jeton_actualisation']
            )
        );
    }

    public function test_renouvellement_conserve_les_autres_sessions(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $sessionTelephone = $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

        $sessionOrdinateur = $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

        $this->associerJetonUtilisateur(
            $utilisateur,
            $sessionTelephone['jeton_actualisation']
        );

        $nouveauxJetons = $this->jetonService
            ->renouvelerJetonsSessionActuelle($utilisateur);

        $this->assertNotNull($nouveauxJetons);
        $this->assertSame(4, $utilisateur->tokens()->count());

        $this->assertNotNull(
            PersonalAccessToken::findToken(
                $sessionOrdinateur['jeton_acces']
            )
        );

        $this->assertNotNull(
            PersonalAccessToken::findToken(
                $sessionOrdinateur['jeton_actualisation']
            )
        );
    }

    public function test_revocation_totale_supprime_toutes_les_sessions(): void
    {
        $utilisateur = Utilisateur::factory()->create();

        $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

        $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

        $this->assertSame(4, $utilisateur->tokens()->count());

        $this->jetonService
            ->revoquerToutesLesSessionsUtilisateur($utilisateur);

        $this->assertSame(0, $utilisateur->tokens()->count());
    }

    private function associerJetonUtilisateur(
        Utilisateur $utilisateur,
        string      $jetonEnClair
    ): Utilisateur
    {
        $jeton = PersonalAccessToken::findToken($jetonEnClair);

        $this->assertNotNull($jeton);

        $utilisateur->withAccessToken($jeton);

        return $utilisateur;
    }
}
