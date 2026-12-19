<?php

namespace App\Services\Question;

use App\Models\Question;
use App\Models\Theme;
use Illuminate\Support\Collection;

class SelectionQuestionsService
{
    private const REPARTITION_NIVEAU_CLASSIQUE = [
        'Facile' => 2,
        'Moyenne' => 2,
        'Difficile' => 2,
        'Extreme' => 1,
    ];

    private const REPARTITION_NIVEAU_BOSS = [
        'Facile' => 5,
        'Moyenne' => 5,
        'Difficile' => 5,
        'Extreme' => 5,
    ];

    public function selectionnerQuestionsDuNiveau(
        Theme $theme,
        bool $estBoss
    ): Collection
    {
        $repartition = $this->determinerRepartitionDesQuestions(
            $estBoss
        );

        $questions = collect();

        foreach ($repartition as $difficulte => $nombreQuestions) {
            $questionsSelectionnees = $this->selectionnerQuestionsParDifficulte(
                $theme,
                $difficulte,
                $nombreQuestions
            );

            $questions = $questions->concat(
                $questionsSelectionnees
            );
        }

        return $questions;
    }

    private function determinerRepartitionDesQuestions(
        bool $estBoss
    ): array
    {
        return $estBoss
            ? self::REPARTITION_NIVEAU_BOSS
            : self::REPARTITION_NIVEAU_CLASSIQUE;
    }

    private function selectionnerQuestionsParDifficulte(
        Theme $theme,
        string $difficulte,
        int $nombreQuestions
    ): Collection
    {
        return Question::query()
            ->where('theme_id', $theme->id)
            ->where('difficulte', $difficulte)
            ->inRandomOrder()
            ->limit($nombreQuestions)
            ->get();
    }
}
