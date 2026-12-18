<?php

namespace App\Http\Controllers;

use App\Http\Requests\Authentification\ConnexionRequest;
use App\Http\Requests\Authentification\DemandeReinitialisationRequest;
use App\Http\Requests\Authentification\InscriptionRequest;
use App\Http\Requests\Authentification\ReinitialisationMotDePasseRequest;
use App\Services\Authentification\AuthentificationService;
use App\Services\Authentification\JetonService;
use App\Services\Authentification\MotDePasseService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthentificationController extends Controller
{
    public function __construct(
        private readonly AuthentificationService $authentificationService,
        private readonly JetonService $jetonService,
        private readonly MotDePasseService $motDePasseService
    ) {
    }

    public function recupererUtilisateurConnecte(Request $request): JsonResponse
    {
        return response()->json([
            'utilisateur' => $request->user(),
        ]);
    }

    public function inscrireNouvelUtilisateur(
        InscriptionRequest $request
    ): JsonResponse {
        $resultatInscription = $this->authentificationService
            ->inscrireNouvelUtilisateur($request->validated());

        return response()->json([
            'message' => 'Inscription réussie.',
            ...$resultatInscription,
        ], 201);
    }

    public function connecterUtilisateurMobile(
        ConnexionRequest $request
    ): JsonResponse {
        $donneesConnexion = $request->validated();

        $utilisateur = $this->authentificationService
            ->verifierIdentifiantsUtilisateur(
                $donneesConnexion['email'],
                $donneesConnexion['mot_de_passe']
            );

        if (!$utilisateur) {
            return $this->retournerErreurIdentifiantsIncorrects();
        }

        $jetons = $this->jetonService
            ->creerJetonsNouvelleSession($utilisateur);

        return response()->json([
            'message' => 'Connexion réussie.',
            'utilisateur' => $utilisateur,
            'authentification' => $jetons,
        ]);
    }

    public function connecterUtilisateurWeb(
        ConnexionRequest $request
    ): JsonResponse {
        $donneesConnexion = $request->validated();

        $utilisateur = $this->authentificationService
            ->verifierIdentifiantsUtilisateur(
                $donneesConnexion['email'],
                $donneesConnexion['mot_de_passe']
            );

        if (!$utilisateur) {
            return $this->retournerErreurIdentifiantsIncorrects();
        }

        Auth::guard('web')->login($utilisateur);

        $request->session()->regenerate();

        return response()->json([
            'message' => 'Connexion web réussie.',
            'utilisateur' => $utilisateur,
        ]);
    }

    public function deconnecterUtilisateurWeb(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Déconnexion web réussie.',
        ]);
    }

    public function renouvelerJetonsAuthentification(Request $request): JsonResponse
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

    public function deconnecterUtilisateurMobile(Request $request): JsonResponse
    {
        $this->jetonService
            ->revoquerJetonsSessionActuelle($request->user());

        return response()->json([
            'message' => 'Déconnexion réussie.',
        ]);
    }

    public function demanderReinitialisationMotDePasse(
        DemandeReinitialisationRequest $request
    ): JsonResponse {
        $this->motDePasseService
            ->envoyerLienReinitialisationMotDePasse(
                $request->validated('email')
            );

        return response()->json([
            'message' => 'Si un compte correspond à cette adresse, tu recevras un lien de réinitialisation.',
        ]);
    }

    public function reinitialiserMotDePasseUtilisateur(
        ReinitialisationMotDePasseRequest $request
    ): RedirectResponse {
        $reinitialisationReussie = $this->motDePasseService
            ->reinitialiserMotDePasseUtilisateur(
                $request->validated()
            );

        if (!$reinitialisationReussie) {
            return back()->withErrors([
                'email' => 'Lien invalide ou expiré. Demande un nouveau lien depuis l’application.',
            ]);
        }

        return redirect()->route('password.done');
    }

    private function retournerErreurIdentifiantsIncorrects(): JsonResponse
    {
        return response()->json([
            'message' => 'Adresse email ou mot de passe incorrect.',
        ], 422);
    }
}

