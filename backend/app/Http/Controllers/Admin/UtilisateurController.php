<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ModifierUtilisateurRequest;
use App\Models\Utilisateur;
use App\Services\Admin\UtilisateurAdminService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UtilisateurController extends Controller
{
    public function __construct(
        private readonly UtilisateurAdminService $utilisateurAdminService
    ) {
    }

    public function recupererListeUtilisateurs(): JsonResponse
    {
        return response()->json(
            $this->utilisateurAdminService
                ->recupererUtilisateursAvecNombreDeParties()
        );
    }

    public function modifierUtilisateur(
        ModifierUtilisateurRequest $request,
        Utilisateur $utilisateur
    ): JsonResponse
    {
        $utilisateurModifie = $this->utilisateurAdminService
            ->modifierInformationsUtilisateur(
                $utilisateur,
                $request->validated()
            );

        return response()->json([
            'message' => 'Utilisateur modifié.',
            'utilisateur' => $utilisateurModifie,
        ]);
    }

    public function supprimerUtilisateur(
        Request $request,
        Utilisateur $utilisateur
    ): JsonResponse
    {
        $supprimeSonCompte = $request->user()->is($utilisateur);

        $this->utilisateurAdminService
            ->supprimerCompteUtilisateur($utilisateur);

        if ($supprimeSonCompte && $request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json([
            'message' => 'Utilisateur supprimé.',
        ]);
    }
}
