<?php

namespace App\Services\Question;

use App\Exceptions\QuestionException;
use App\Models\Partie;
use App\Models\QuestionPosee;
use App\Regles\ReglesJeu;
use Illuminate\Support\Facades\DB;

class CorrectionReponseService
{
    public function __construct(
        private readonly FinNiveauService $finNiveauService
    )
    {
    }

    public function corrigerReponseDuJoueur(
        Partie $partie,
        int    $utilisateurId,
        int    $questionPoseeId,
        string $reponse
    ): array
    {
        return DB::transaction(function () use (
            $partie,
            $utilisateurId,
            $questionPoseeId,
            $reponse
        ): array {
            $partieVerrouillee = $this->recupererEtVerrouillerPartie(
                $partie->id,
                $utilisateurId
            );

            $questionPosee = $this->recupererEtVerrouillerQuestion(
                $partieVerrouillee,
                $questionPoseeId
            );

            $reponseDonnee = trim($reponse);

            $bonneReponse =
                $questionPosee->contenu_fige['reponse_correcte'];

            $estCorrecte = $reponseDonnee === trim($bonneReponse);

            if ($this->peutBeneficierDuJokerBack(
                $partieVerrouillee,
                $questionPosee,
                $estCorrecte
            )) {
                return $this->accorderSecondeTentative(
                    $partieVerrouillee,
                    $questionPosee,
                    $reponseDonnee
                );
            }

            $this->enregistrerReponseDuJoueur(
                $questionPosee,
                $reponseDonnee,
                $estCorrecte
            );

            $this->mettreAJourStatistiquesDeLaPartie(
                $partieVerrouillee,
                $estCorrecte
            );

            $resultatNiveau = $this->finNiveauService
                ->traiterFinNiveauSiNecessaire($partieVerrouillee);

            return $this->preparerResultatDeLaCorrection(
                $partieVerrouillee,
                $estCorrecte,
                $bonneReponse,
                $resultatNiveau
            );
        }, 5);
    }

    private function recupererEtVerrouillerPartie(
        int $partieId,
        int $utilisateurId
    ): Partie
    {
        $partie = Partie::query()
            ->whereKey($partieId)
            ->lockForUpdate()
            ->firstOrFail();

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

        return $partie;
    }

    private function recupererEtVerrouillerQuestion(
        Partie $partie,
        int    $questionPoseeId
    ): QuestionPosee
    {
        $questionPosee = $partie->questionsPosees()
            ->whereKey($questionPoseeId)
            ->lockForUpdate()
            ->first();

        if (!$questionPosee) {
            throw new QuestionException(
                'Cette question n’appartient pas à la partie.',
                404
            );
        }

        if ($questionPosee->est_correcte !== null) {
            throw new QuestionException(
                'Cette question a déjà été répondue.',
                422
            );
        }

        return $questionPosee;
    }

    private function peutBeneficierDuJokerBack(
        Partie        $partie,
        QuestionPosee $questionPosee,
        bool          $estCorrecte
    ): bool
    {
        return !$estCorrecte
            && $partie->role === 'back'
            && $questionPosee->joker_utilise
            && !$questionPosee->rattrapage_utilise;
    }

    private function accorderSecondeTentative(
        Partie        $partie,
        QuestionPosee $questionPosee,
        string        $reponseDonnee
    ): array
    {
        $questionPosee->update([
            'reponse_donnee' => $reponseDonnee,
            'rattrapage_utilise' => true,
        ]);

        return [
            'message' =>
                'Mauvaise réponse, mais le joker back vous accorde une seconde tentative.',
            'est_correcte' => false,
            'rattrapage_autorise' => true,
            'question_posee_id' => $questionPosee->id,
            'points_gagnes' => 0,
            'erreurs_niveau' => $partie->erreurs_niveau,
            'score_total' => $partie->score_total,
            'statut_partie' => $partie->statut,
        ];
    }

    private function enregistrerReponseDuJoueur(
        QuestionPosee $questionPosee,
        string        $reponseDonnee,
        bool          $estCorrecte
    ): void
    {
        $questionPosee->update([
            'reponse_donnee' => $reponseDonnee,
            'est_correcte' => $estCorrecte,
        ]);
    }

    private function mettreAJourStatistiquesDeLaPartie(
        Partie $partie,
        bool   $estCorrecte
    ): void
    {
        if ($estCorrecte) {
            $partie->bonnes_reponses_niveau++;
            $partie->questions_correctes_total++;

            $partie->score_total +=
                ReglesJeu::POINTS_PAR_BONNE_REPONSE;
        } else {
            $partie->erreurs_niveau++;
        }

        $partie->save();
    }

    private function preparerResultatDeLaCorrection(
        Partie $partie,
        bool   $estCorrecte,
        string $bonneReponse,
        array  $resultatNiveau
    ): array
    {
        $message = $resultatNiveau['mention'] ?? (
        $estCorrecte
            ? 'Bonne réponse.'
            : 'Mauvaise réponse.'
        );

        $viesRestantes = ReglesJeu::calculerNombreViesRestantes(
            (int)$partie->niveau_actuel,
            (int)$partie->erreurs_niveau
        );

        return [
            'message' => $message,
            'est_correcte' => $estCorrecte,
            'reponse_correcte' => $bonneReponse,

            'points_gagnes' => $estCorrecte
                ? ReglesJeu::POINTS_PAR_BONNE_REPONSE
                : 0,

            'bonnes_reponses_niveau' =>
                $partie->bonnes_reponses_niveau,

            'erreurs_niveau' => $partie->erreurs_niveau,
            'vies_restantes' => $viesRestantes,
            'score_total' => $partie->score_total,
            'statut_partie' => $partie->statut,
            'est_rejeu' => (bool)$partie->est_rejeu,

            ...$resultatNiveau,
        ];
    }
}
