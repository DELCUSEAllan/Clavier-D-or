<?php

namespace App\Http\Controllers;

use App\Http\Requests\Authentification\ConnexionRequest;
use App\Http\Requests\Authentification\DemandeReinitialisationRequest;
use App\Http\Requests\Authentification\InscriptionRequest;
use App\Http\Requests\Authentification\ReinitialisationMotDePasseRequest;
use App\Models\Theme;
use App\Models\Utilisateur;
use App\Services\Authentification\JetonService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;

class AuthentificationController extends Controller
{
    public function __construct(
        private readonly JetonService $jetonService
    )
    {
    }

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

        $jetons = $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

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

        $jetons = $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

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
        $nouveauxJetons = $this->jetonService
            ->renouvelerJetonsSessionActuelle($request->user());

        if ($nouveauxJetons === null) {
            return response()->json([
                'message' => 'Jeton d’actualisation invalide.',
            ], 403);
        }

        return response()->json([
            'message' => 'Jetons actualisés.',
            'authentification' => $nouveauxJetons,
        ]);
    }

    public function deconnexion(Request $request): JsonResponse
    {
        $this->jetonService
            ->revoquerJetonsSessionActuelle($request->user());

        return response()->json([
            'message' => 'Déconnexion réussie.',
        ]);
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
                $this->jetonService
                    ->revoquerToutesLesSessionsUtilisateur($utilisateur);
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

