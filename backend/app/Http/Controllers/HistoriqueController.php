<?php

namespace App\Http\Controllers;

use App\Services\Statistiques\HistoriqueService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HistoriqueController extends Controller
{
    public function __construct(
        private readonly HistoriqueService $historiqueService
    )
    {
    }

    public function afficherHistoriqueUtilisateur(
        Request $request
    ): JsonResponse
    {
        $historiqueUtilisateur = $this->historiqueService
            ->recupererHistoriqueUtilisateur($request->user());

        return response()->json($historiqueUtilisateur);
    }
}
