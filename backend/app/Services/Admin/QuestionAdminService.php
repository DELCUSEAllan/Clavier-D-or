<?php

namespace App\Services\Admin;

use App\Models\Question;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class QuestionAdminService
{
    private const QUESTIONS_PAR_PAGE = 20;

    public function recupererQuestionsAvecLeurTheme(): LengthAwarePaginator
    {
        return Question::query()
            ->with('theme:id,nom,numero_niveau')
            ->orderBy('theme_id')
            ->orderBy('difficulte')
            ->paginate(self::QUESTIONS_PAR_PAGE);
    }

    public function creerNouvelleQuestion(
        array $donnees
    ): Question
    {
        $question = Question::create($donnees);

        return $question->load('theme');
    }

    public function modifierQuestionExistante(
        Question $question,
        array    $donnees
    ): Question
    {
        $question->update($donnees);

        return $question->load('theme');
    }

    public function supprimerQuestion(
        Question $question
    ): void
    {
        $question->delete();
    }
}
