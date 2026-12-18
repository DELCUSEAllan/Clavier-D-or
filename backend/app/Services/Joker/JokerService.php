<?php

namespace App\Services\Joker;

use App\Exceptions\JokerException;
use App\Models\Partie;
use App\Models\QuestionPosee;
use App\Models\Utilisateur;
use Illuminate\Support\Facades\DB;

class JokerService
{
    public function __construct(
        private readonly JokerFrontService  $jokerFrontService,
        private readonly JokerBackService   $jokerBackService,
        private readonly JokerMobileService $jokerMobileService
    )
    {
    }

    public function utiliserJokerPourQuestionActuelle(
        Utilisateur $utilisateur,
        Partie      $partie,
        int         $identifiantQuestionPosee
    ): array
    {
        return DB::transaction(function () use (
            $utilisateur,
            $partie,
            $identifiantQuestionPosee
        ): array {
            $partieVerrouillee = $this->recupererEtVerrouillerPartie(
                $partie
            );

            $this->verifierDisponibiliteJoker(
                $utilisateur,
                $partieVerrouillee
            );

            $questionPosee = $this->recupererQuestionActuelleVerrouillee(
                $partieVerrouillee
            );

            $this->verifierUtilisationJokerSurQuestion(
                $questionPosee,
                $identifiantQuestionPosee
            );

            $resultatJoker = $this->appliquerJokerSelonRole(
                $partieVerrouillee,
                $questionPosee
            );

            $partieVerrouillee->decrement('jokers_restants');

            return [
                ...$resultatJoker,
                'jokers_restants' =>
                    (int)$partieVerrouillee->jokers_restants,
            ];
        }, 5);
    }

    private function recupererEtVerrouillerPartie(
        Partie $partie
    ): Partie
    {
        return Partie::query()
            ->whereKey($partie->id)
            ->lockForUpdate()
            ->firstOrFail();
    }

    private function verifierDisponibiliteJoker(
        Utilisateur $utilisateur,
        Partie      $partie
    ): void
    {
        if ($partie->utilisateur_id !== $utilisateur->id) {
            throw new JokerException(
                'Vous ne pouvez pas accéder à cette partie.',
                JokerException::ACCES_INTERDIT
            );
        }

        if ($partie->statut !== 'en_cours') {
            throw new JokerException(
                'Cette partie n’est plus en cours.'
            );
        }

        if ($partie->jokers_restants <= 0) {
            throw new JokerException(
                'Vous n’avez plus de joker disponible.'
            );
        }
    }

    private function recupererQuestionActuelleVerrouillee(
        Partie $partie
    ): QuestionPosee
    {
        $questionPosee = $partie->questionsPosees()
            ->whereNull('est_correcte')
            ->orderBy('ordre')
            ->lockForUpdate()
            ->first();

        if (!$questionPosee) {
            throw new JokerException(
                'Il n’y a plus de question en attente.'
            );
        }

        return $questionPosee;
    }

    private function verifierUtilisationJokerSurQuestion(
        QuestionPosee $questionPosee,
        int           $identifiantQuestionPosee
    ): void
    {
        if ($questionPosee->id !== $identifiantQuestionPosee) {
            throw new JokerException(
                'Cette question n’est plus la question actuelle.',
                JokerException::QUESTION_OBSOLETE
            );
        }

        if ($questionPosee->joker_utilise) {
            throw new JokerException(
                'Un joker a déjà été utilisé sur cette question.'
            );
        }
    }

    private function appliquerJokerSelonRole(
        Partie        $partie,
        QuestionPosee $questionPosee
    ): array
    {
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

            default => throw new JokerException(
                'Ce joker n’est pas disponible.'
            ),
        };

        if ($resultatJoker === null) {
            throw new JokerException(
                'Aucune autre question de cette difficulté n’est disponible.'
            );
        }

        return $resultatJoker;
    }
}
