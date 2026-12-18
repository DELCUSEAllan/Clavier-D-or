<?php

namespace App\Http\Controllers;

use App\Http\Requests\Authentification\ConnexionRequest;
use App\Http\Requests\Authentification\DemandeReinitialisationRequest;
use App\Http\Requests\Authentification\InscriptionRequest;
use App\Http\Requests\Authentification\ReinitialisationMotDePasseRequest;
use App\Models\Theme;
use App\Models\Utilisateur;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Laravel\Sanctum\PersonalAccessToken;

class AuthentificationController extends Controller
{
    private const DUREE_ACCES_MINUTES = 15;
    private const DUREE_ACTUALISATION_JOURS = 30;

    public function utilisateur(Request $request): JsonResponse
    {
        return response()->json([
            'utilisateur' => $request->user(),
        ]);
    }

    public function inscription(
        InscriptionRequest $request
    ): JsonResponse
    {
        $donnees = $request->validated();

        $utilisateur = Utilisateur::create($donnees);

        $themes = Theme::orderBy('numero_niveau')->get();

        foreach ($themes as $theme) {
            $utilisateur->progressionsNiveaux()->create([
                'theme_id' => $theme->id,
                'meilleur_score' => 0,
                'est_deverrouille' => $theme->numero_niveau === 1,
            ]);
        }

        $jetons = $this->creerPaireJetons($utilisateur);

        return response()->json([
            'message' => 'Inscription réussie.',
            'utilisateur' => $utilisateur,
            'authentification' => $jetons,
        ], 201);
    }

    public function connexion(
        ConnexionRequest $request
    ): JsonResponse
    {
        $donnees = $request->validated();

        $utilisateur = Utilisateur::where('email', $donnees['email'])->first();

        if (
            !$utilisateur || !Hash::check($donnees['mot_de_passe'], $utilisateur->mot_de_passe)
        ) {
            return response()->json([
                'message' => 'Adresse email ou mot de passe incorrect.',
            ], 422);
        }

        $jetons = $this->creerPaireJetons($utilisateur);

        return response()->json([
            'message' => 'Connexion réussie.',
            'utilisateur' => $utilisateur,
            'authentification' => $jetons,
        ]);
    }

    public function connexionWeb(
        ConnexionRequest $request
    ): JsonResponse
    {
        $donnees = $request->validated();

        $utilisateur = Utilisateur::where(
            'email',
            $donnees['email']
        )->first();

        if (!$utilisateur|| !Hash::check($donnees['mot_de_passe'],$utilisateur->mot_de_passe)
        ) {
            return response()->json([
                'message' => 'Adresse email ou mot de passe incorrect.',
            ], 422);
        }

        Auth::guard('web')->login($utilisateur);

        $request->session()->regenerate();

        return response()->json([
            'message' => 'Connexion web réussie.',
            'utilisateur' => $utilisateur,
        ]);
    }

    public function deconnexionWeb(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Déconnexion web réussie.',
        ]);
    }

    public function rafraichir(Request $request): JsonResponse
    {
        $utilisateur = $request->user();
        $jetonActuel = $utilisateur->currentAccessToken();

        $estJetonActualisation = $jetonActuel instanceof PersonalAccessToken && str_starts_with($jetonActuel->name, 'refresh:') && in_array(
                'refresh',
                $jetonActuel->abilities ?? [],
                true
            );

        if (!$estJetonActualisation) {
            return response()->json([
                'message' => 'Jeton d’actualisation invalide.',
            ], 403);
        }

        $identifiantSession = Str::after($jetonActuel->name, 'refresh:');

        $jetons = $this->creerPaireJetons($utilisateur, $identifiantSession, true);

        return response()->json([
            'message' => 'Jetons actualisés.',
            'authentification' => $jetons,
        ]);
    }

    public function deconnexion(Request $request): JsonResponse
    {
        $utilisateur = $request->user();
        $jetonActuel = $utilisateur->currentAccessToken();

        if ($jetonActuel instanceof PersonalAccessToken) {
            if (str_contains($jetonActuel->name, ':')) {
                $identifiantSession = Str::after(
                    $jetonActuel->name,
                    ':'
                );

                $utilisateur->tokens()
                    ->whereIn('name', [
                        "access:$identifiantSession",
                        "refresh:$identifiantSession",
                    ])
                    ->delete();
            } else {
                $jetonActuel->delete();
            }
        }

        return response()->json([
            'message' => 'Déconnexion réussie.',
        ]);
    }

    private function creerPaireJetons(Utilisateur $utilisateur, ?string $identifiantSession = null, bool $remplacer = false): array
    {
        return DB::transaction(function () use ($utilisateur, $identifiantSession, $remplacer): array {
            $identifiantSession ??= (string)Str::uuid();

            if ($remplacer) {
                $utilisateur->tokens()
                    ->whereIn('name', [
                        "access:$identifiantSession",
                        "refresh:$identifiantSession",
                    ])
                    ->delete();
            }

            $expirationAcces = now()->addMinutes(self::DUREE_ACCES_MINUTES);

            $expirationActualisation = now()->addDays(self::DUREE_ACTUALISATION_JOURS);

            $jetonAcces = $utilisateur->createToken(
                "access:$identifiantSession",
                ['access'],
                $expirationAcces)->plainTextToken;

            $jetonActualisation = $utilisateur->createToken(
                "refresh:$identifiantSession",
                ['refresh'],
                $expirationActualisation)->plainTextToken;

            return [
                'type' => 'Bearer',
                'jeton_acces' => $jetonAcces,
                'jeton_actualisation' => $jetonActualisation,
                'expiration_acces' => $expirationAcces->toIso8601String(),
                'expiration_actualisation' => $expirationActualisation->toIso8601String(),
            ];
        });
    }

    public function demanderReinitialisation(
        DemandeReinitialisationRequest $request
    ): JsonResponse
    {
        $donnees = $request->validated();

        Password::sendResetLink($donnees);

        return response()->json([
            'message' => 'Si un compte correspond à cette adresse, tu recevras un lien de réinitialisation.',
        ]);
    }

    public function reinitialiserMotDePasse(
        ReinitialisationMotDePasseRequest $request
    ): RedirectResponse
    {
        $donnees = $request->validated();

        $statut = Password::reset(
            $donnees,
            function (Utilisateur $utilisateur, string $password): void {
                $utilisateur->mot_de_passe = $password;
                $utilisateur->save();
                $utilisateur->tokens()->delete();
            }
        );

        if ($statut !== Password::PasswordReset) {
            return back()->withErrors([
                'email' => 'Lien invalide ou expiré. Demande un nouveau lien depuis l’application.',
            ]);
        }

        return redirect()->route('password.done');
    }
}

