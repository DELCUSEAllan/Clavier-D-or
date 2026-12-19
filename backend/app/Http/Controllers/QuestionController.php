<?php

namespace App\Http\Controllers;

use App\Exceptions\QuestionException;
use App\Http\Requests\Question\ReponseQuestionRequest;
use App\Models\Partie;
use App\Services\Question\CorrectionReponseService;
use App\Services\Question\QuestionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QuestionController extends Controller
{
    public function __construct(
        private readonly QuestionService $questionService,
        private readonly CorrectionReponseService $correctionReponseService
    ) {
    }

    public function recupererQuestionSuivante(
        Request $request,
        Partie $partie
    ): JsonResponse
    {
        if ($partie->utilisateur_id !== $request->user()->id) {
            throw new QuestionException(
                'Vous ne pouvez pas accéder à cette partie.',
                403
            );
        }

        if ($partie->statut !== 'en_cours') {
            throw new QuestionException(
                'Cette partie n’est plus en cours.',
                422
            );
        }

        return response()->json(
            $this->questionService
                ->recupererQuestionSuivanteDeLaPartie($partie)
        );
    }

    public function soumettreReponseDuJoueur(
        ReponseQuestionRequest $request,
        Partie $partie
    ): JsonResponse
    {
        $donnees = $request->validated();

        $correction = $this->correctionReponseService
            ->corrigerReponseDuJoueur(
                $partie,
                $request->user()->id,
                (int)$donnees['question_posee_id'],
                $donnees['reponse']
            );

        return response()->json($correction);
    }
}
