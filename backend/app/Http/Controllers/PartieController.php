<?php

namespace App\Http\Controllers;

use App\Http\Requests\Partie\DemarrerPartieRequest;
use App\Models\Partie;
use App\Services\Partie\ContinuationPartieService;
use App\Services\Partie\DemarragePartieService;
use App\Services\Partie\PartieService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PartieController extends Controller
{
    public function __construct(
        private readonly DemarragePartieService    $demarragePartieService,
        private readonly ContinuationPartieService $continuationPartieService,
        private readonly PartieService             $partieService
    ) {
    }

    public function demarrerNouvellePartie(
        DemarrerPartieRequest $request
    ): JsonResponse
    {
        $resultat = $this->demarragePartieService
            ->demarrerNouvellePartie(
                $request->user()->id,
                $request->validated()
            );

        return response()->json($resultat, 201);
    }

    public function continuerVersNiveauSuivant(
        Request $request,
        Partie  $partie
    ): JsonResponse
    {
        $resultat = $this->continuationPartieService
            ->demarrerNiveauSuivant(
                $partie,
                $request->user()
            );

        return response()->json($resultat);
    }

    public function abandonnerPartie(
        Request $request,
        Partie  $partie
    ): JsonResponse
    {
        $partieAbandonnee = $this->partieService
            ->abandonnerPartieDuJoueur(
                $partie,
                $request->user()->id
            );

        return response()->json([
            'message' => 'Partie abandonnée.',
            'partie' => $partieAbandonnee,
        ]);
    }

    public function recupererPartieActuelle(
        Request $request
    ): JsonResponse
    {
        $resultat = $this->partieService
            ->recupererPartieActuelleDuJoueur(
                $request->user()
            );

        return response()->json($resultat);
    }
}
