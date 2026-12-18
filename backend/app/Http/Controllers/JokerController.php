<?php

namespace App\Http\Controllers;

use App\Exceptions\JokerException;
use App\Http\Requests\Joker\UtilisationJokerRequest;
use App\Models\Partie;
use App\Services\Joker\JokerService;
use Illuminate\Http\JsonResponse;

class JokerController extends Controller
{
    public function __construct(
        private readonly JokerService $jokerService
    ) {
    }

    public function utiliserJokerPourQuestionActuelle(
        UtilisationJokerRequest $request,
        Partie $partie
    ): JsonResponse
    {
        try {
            $resultatJoker = $this->jokerService
                ->utiliserJokerPourQuestionActuelle(
                    $request->user(),
                    $partie,
                    (int)$request->validated('question_posee_id')
                );

            return response()->json($resultatJoker);
        } catch (JokerException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], $exception->getCode());
        }
    }
}
