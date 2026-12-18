<?php

namespace App\Http\Controllers;

use App\Http\Requests\Joker\UtilisationJokerRequest;
use App\Models\Partie;
use App\Services\Joker\JokerBackService;
use App\Services\Joker\JokerFrontService;
use App\Services\Joker\JokerMobileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class JokerController extends Controller
{
    public function __construct(
        private readonly JokerFrontService  $jokerFrontService,
        private readonly JokerBackService   $jokerBackService,
        private readonly JokerMobileService $jokerMobileService
    ) {
    }

    public function utiliserJoker(
        UtilisationJokerRequest $request,
        Partie $partie
    ): JsonResponse
    {
        $donnees = $request->validated();

        return DB::transaction(function () use (
            $request,
            $partie,
            $donnees
        ): JsonResponse {
            $partie = Partie::query()
                ->whereKey($partie->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($partie->utilisateur_id !== $request->user()->id) {
                return response()->json([
                    'message' => 'Vous ne pouvez pas accéder à cette partie.',
                ], 403);
            }

            if ($partie->statut !== 'en_cours') {
                return response()->json([
                    'message' => 'Cette partie n’est plus en cours.',
                ], 422);
            }

            if ($partie->jokers_restants <= 0) {
                return response()->json([
                    'message' => 'Vous n’avez plus de joker disponible.',
                ], 422);
            }

            $questionPosee = $partie->questionsPosees()
                ->whereNull('est_correcte')
                ->orderBy('ordre')
                ->lockForUpdate()
                ->first();

            if (!$questionPosee) {
                return response()->json([
                    'message' => 'Il n’y a plus de question en attente.',
                ], 422);
            }

            if ($questionPosee->id !== (int)$donnees['question_posee_id']) {
                return response()->json([
                    'message' => 'Cette question n’est plus la question actuelle.',
                ], 409);
            }

            if ($questionPosee->joker_utilise) {
                return response()->json([
                    'message' => 'Un joker a déjà été utilisé sur cette question.',
                ], 422);
            }

            if (!in_array($partie->role, ['front', 'back', 'mobile'], true)) {
                return response()->json([
                    'message' => 'Ce joker n’est pas disponible.',
                ], 422);
            }

            $resultatJoker = match ($partie->role) {
                'front' => $this->jokerFrontService
                    ->remplacerQuestionActuelle(
                        $partie,
                        $questionPosee
                    ),

                'back' => $this->jokerBackService
                    ->activerSecondeTentative($questionPosee),

                'mobile' => $this->jokerMobileService
                    ->revelerPremiereLettreBonneReponse($questionPosee),
            };

            if ($resultatJoker === null) {
                return response()->json([
                    'message' => 'Aucune autre question de cette difficulté n’est disponible.',
                ], 422);
            }

            $partie->decrement('jokers_restants');

            return response()->json([
                ...$resultatJoker,
                'jokers_restants' => (int)$partie->jokers_restants,
            ]);
        }, 5);
    }
}
