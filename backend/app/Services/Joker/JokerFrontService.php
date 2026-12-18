<?php

namespace App\Services\Joker;

use App\Models\Partie;
use App\Models\Question;
use App\Models\QuestionPosee;
use App\Services\Question\PropositionService;

class JokerFrontService
{
    public function __construct(
        private readonly PropositionService $propositionService
    )
    {
    }

    public function remplacerQuestionActuelle(
        Partie        $partie,
        QuestionPosee $questionPosee
    ): ?array
    {
        $nouvelleQuestion = $this->rechercherQuestionDeRemplacement(
            $partie,
            $questionPosee
        );

        if (!$nouvelleQuestion) {
            return null;
        }

        $ordreQuestionActuelle = $questionPosee->ordre;

        $this->archiverQuestionRemplacee(
            $partie,
            $questionPosee
        );

        $nouvelleQuestionPosee = $this->creerQuestionDeRemplacement(
            $partie,
            $nouvelleQuestion,
            $ordreQuestionActuelle
        );

        return [
            'message' => 'La question a été remplacée.',
            'question' => $this->preparerQuestionPourAffichage(
                $nouvelleQuestionPosee
            ),
        ];
    }

    private function rechercherQuestionDeRemplacement(
        Partie        $partie,
        QuestionPosee $questionPosee
    ): ?Question
    {
        $contenuQuestion = $questionPosee->contenu_fige;

        $identifiantsQuestionsDejaUtilisees = $partie
            ->questionsPosees()
            ->pluck('question_id');

        return Question::query()
            ->where('theme_id', $contenuQuestion['theme_id'])
            ->where('difficulte', $contenuQuestion['difficulte'])
            ->whereNotIn('id', $identifiantsQuestionsDejaUtilisees)
            ->inRandomOrder()
            ->first();
    }

    private function archiverQuestionRemplacee(
        Partie        $partie,
        QuestionPosee $questionPosee
    ): void
    {
        $dernierOrdre = (int)$partie
            ->questionsPosees()
            ->max('ordre');

        $questionPosee->update([
            'ordre' => $dernierOrdre + 1,
            'est_correcte' => false,
            'joker_utilise' => true,
            'est_remplacee_par_joker' => true,
        ]);
    }

    private function creerQuestionDeRemplacement(
        Partie   $partie,
        Question $nouvelleQuestion,
        int      $ordreQuestion
    ): QuestionPosee
    {
        return $partie->questionsPosees()->create([
            'question_id' => $nouvelleQuestion->id,
            'ordre' => $ordreQuestion,
            'contenu_fige' => QuestionPosee::figer(
                $nouvelleQuestion
            ),
        ]);
    }

    private function preparerQuestionPourAffichage(
        QuestionPosee $questionPosee
    ): array
    {
        $contenuQuestion = $questionPosee->contenu_fige;

        $propositions = $this->propositionService
            ->preparerEtMelangerPropositions($contenuQuestion);

        return [
            'question_posee_id' => $questionPosee->id,
            'ordre' => $questionPosee->ordre,
            'intitule' => $contenuQuestion['intitule'],
            'type_question' => $contenuQuestion['type_question'],
            'difficulte' => $contenuQuestion['difficulte'],
            'propositions' => $propositions,
        ];
    }
}
