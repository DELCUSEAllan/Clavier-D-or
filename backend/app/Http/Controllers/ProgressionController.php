<?php

namespace App\Http\Controllers;

use App\Services\Progression\ProgressionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProgressionController extends Controller
{
    public function __construct(
        private readonly ProgressionService $progressionService
    )
    {
    }

    public function afficherProgressionUtilisateur(
        Request $request
    ): JsonResponse
    {
        $progressionUtilisateur = $this->progressionService
            ->recupererProgressionUtilisateur($request->user());

        return response()->json($progressionUtilisateur);
    }
}
