<?php

namespace App\Services\Question;

use App\Models\Partie;
use App\Models\QuestionPosee;
use App\Models\Theme;
use App\Regles\ReglesJeu;
use App\Services\Joker\JokerMobileService;

class QuestionService
{
    public function __construct(
        private readonly PropositionService $propositionService,
        private readonly JokerMobileService $jokerMobileService
    )
    {
    }

    public function recupererQuestionSuivanteDeLaPartie(
        Partie $partie,
        int    $utilisateurId
    ): array
    {
        $this->verifierAutorisationAccesAuxQuestions(
            $partie,
            $utilisateurId
        );

        $questionPosee = $this->recupererPremiereQuestionSansReponse(
            $partie
        );

        return [
            'theme' => $this->recupererNomThemeDuNiveau(
                (int)$partie->niveau_actuel
            ),
            'terminee' => false,
            'est_rejeu' => (bool)$partie->est_rejeu,
            'role' => $partie->role,
            'niveau_actuel' => (int)$partie->niveau_actuel,

            'numero_question' => $this->calculerNumeroQuestionActuelle(
                $partie
            ),

            'score_total' => (int)$partie->score_total,
            'jokers_restants' => (int)$partie->jokers_restants,

            'vies_restantes' => ReglesJeu::calculerNombreViesRestantes(
                (int)$partie->niveau_actuel,
                (int)$partie->erreurs_niveau
            ),

            'joker' => $this->determinerEtatJokerDeLaQuestion(
                $partie,
                $questionPosee
            ),

            'question' => $this->preparerQuestionPourLeJoueur(
                $questionPosee
            ),
        ];
    }

    private function verifierAutorisationAccesAuxQuestions(
        Partie $partie,
        int    $utilisateurId
    ): void
    {
        if ($partie->utilisateur_id !== $utilisateurId) {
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
    }

    private function recupererPremiereQuestionSansReponse(
        Partie $partie
    ): ?QuestionPosee
    {
        return $partie->questionsPosees()
            ->whereNull('est_correcte')
            ->orderBy('ordre')
            ->first();
    }

    private function recupererNomThemeDuNiveau(
        int $numeroNiveau
    ): ?string
    {
        return Theme::query()
            ->where('numero_niveau', $numeroNiveau)
            ->value('nom');
    }

    private function calculerNumeroQuestionActuelle(
        Partie $partie
    ): int
    {
        return (int)$partie->bonnes_reponses_niveau
            + (int)$partie->erreurs_niveau
            + 1;
    }

    private function determinerEtatJokerDeLaQuestion(
        Partie        $partie,
        QuestionPosee $questionPosee
    ): array
    {
        $jokerUtilise = (bool)$questionPosee->joker_utilise;

        $rattrapageUtilise = (bool)$questionPosee->rattrapage_utilise;

        $premiereLettre = null;

        if ($partie->role === 'mobile' && $jokerUtilise) {
            $premiereLettre = $this->jokerMobileService
                ->extrairePremiereLettreBonneReponse($questionPosee);
        }

        $protectionActive = $partie->role === 'back'
            && $jokerUtilise
            && !$rattrapageUtilise;

        return [
            'utilise' => $jokerUtilise,
            'premiere_lettre' => $premiereLettre,
            'protection_active' => $protectionActive,
            'rattrapage_utilise' => $rattrapageUtilise,
        ];
    }

    private function preparerQuestionPourLeJoueur(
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
