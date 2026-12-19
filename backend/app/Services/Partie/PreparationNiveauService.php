<?php

namespace App\Services\Partie;

use App\Models\Partie;
use App\Models\Question;
use App\Models\QuestionPosee;
use App\Models\Theme;
use App\Regles\ReglesJeu;
use App\Services\Question\SelectionQuestionsService;
use Illuminate\Support\Collection;
use RuntimeException;

class PreparationNiveauService
{
    public function __construct(
        private readonly SelectionQuestionsService $selectionQuestionsService
    )
    {
    }

    public function selectionnerQuestionsPourLeNiveau(
        Theme $theme
    ): Collection
    {
        $estBoss = ReglesJeu::estNiveauBoss(
            (int)$theme->numero_niveau
        );

        return $this->selectionQuestionsService
            ->selectionnerQuestionsDuNiveau(
                $theme,
                $estBoss
            );
    }

    public function possedeSuffisammentDeQuestions(
        Collection $questions,
        int        $numeroNiveau
    ): bool
    {
        $nombreQuestionsAttendu = ReglesJeu::determinerNombreQuestionsDuNiveau(
            $numeroNiveau
        );

        return $questions->count() === $nombreQuestionsAttendu;
    }

    public function enregistrerQuestionsDuNiveau(
        Partie     $partie,
        Collection $questions
    ): int
    {
        $dernierOrdre = $this->recupererDernierOrdreDesQuestions(
            $partie
        );

        $donneesQuestions = $this->preparerDonneesDesQuestions(
            $questions,
            $dernierOrdre
        );

        $questionsPosees = $partie->questionsPosees()
            ->createMany($donneesQuestions);

        if ($questionsPosees->count() !== $questions->count()) {
            throw new RuntimeException(
                'La création des questions du niveau a échoué.'
            );
        }

        return $questionsPosees->count();
    }

    private function recupererDernierOrdreDesQuestions(
        Partie $partie
    ): int
    {
        return (int)$partie->questionsPosees()
            ->max('ordre');
    }

    private function preparerDonneesDesQuestions(
        Collection $questions,
        int        $dernierOrdre
    ): array
    {
        return $questions
            ->values()
            ->map(
                fn(Question $question, int $index): array => [
                    'question_id' => $question->id,
                    'ordre' => $dernierOrdre + $index + 1,
                    'contenu_fige' => QuestionPosee::figer($question),
                ]
            )
            ->all();
    }
}
