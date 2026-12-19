<?php

namespace App\Http\Controllers;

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
        $questionSuivante = $this->questionService
            ->recupererQuestionSuivanteDeLaPartie(
                $partie,
                $request->user()->id
            );

        return response()->json($questionSuivante);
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
