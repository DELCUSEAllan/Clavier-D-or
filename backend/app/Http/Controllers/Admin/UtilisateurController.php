<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ModifierUtilisateurRequest;
use App\Models\Utilisateur;
use App\Services\Admin\UtilisateurAdminService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Exceptions\UtilisateurException;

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
    ): JsonResponse {
        try {
            $utilisateurModifie = $this->utilisateurAdminService
                ->modifierInformationsUtilisateur(
                    $request->user(),
                    $utilisateur,
                    $request->validated()
                );

            return response()->json([
                'message' => 'Utilisateur modifié.',
                'utilisateur' => $utilisateurModifie,
            ]);
        } catch (UtilisateurException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], $exception->recupererStatutHttp());
        }
    }

    public function supprimerUtilisateur(
        Request $request,
        Utilisateur $utilisateur
    ): JsonResponse {
        try {
            $this->utilisateurAdminService
                ->supprimerCompteUtilisateur(
                    $request->user(),
                    $utilisateur
                );

            return response()->json([
                'message' => 'Utilisateur supprimé.',
            ]);
        } catch (UtilisateurException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], $exception->recupererStatutHttp());
        }
    }
}
