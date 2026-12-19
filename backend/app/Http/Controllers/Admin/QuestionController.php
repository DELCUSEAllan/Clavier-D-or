<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\EnregistrerQuestionRequest;
use App\Models\Question;
use App\Services\Admin\QuestionAdminService;
use Illuminate\Http\JsonResponse;

class QuestionController extends Controller
{
    public function __construct(
        private readonly QuestionAdminService $questionAdminService
    ) {
    }

    public function recupererListeQuestions(): JsonResponse
    {
        return response()->json(
            $this->questionAdminService
                ->recupererQuestionsAvecLeurTheme()
        );
    }

    public function creerQuestion(
        EnregistrerQuestionRequest $request
    ): JsonResponse
    {
        $question = $this->questionAdminService
            ->creerNouvelleQuestion($request->validated());

        return response()->json([
            'message' => 'Question créée.',
            'question' => $question,
        ], 201);
    }

    public function modifierQuestion(
        EnregistrerQuestionRequest $request,
        Question $question
    ): JsonResponse
    {
        $questionModifiee = $this->questionAdminService
            ->modifierQuestionExistante(
                $question,
                $request->validated()
            );

        return response()->json([
            'message' => 'Question modifiée.',
            'question' => $questionModifiee,
        ]);
    }

    public function supprimerQuestion(
        Question $question
    ): JsonResponse
    {
        $this->questionAdminService->supprimerQuestion($question);

        return response()->json([
            'message' => 'Question supprimée.',
        ]);
    }
}
