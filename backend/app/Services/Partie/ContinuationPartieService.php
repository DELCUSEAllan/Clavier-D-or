<?php

namespace App\Services\Partie;

use App\Exceptions\PartieException;
use App\Models\Partie;
use App\Models\Theme;
use App\Models\Utilisateur;
use App\Regles\ReglesJeu;
use Illuminate\Support\Facades\DB;

class ContinuationPartieService
{
    public function __construct(
        private readonly PreparationNiveauService $preparationNiveauService
    )
    {
    }

    public function demarrerNiveauSuivant(
        Partie      $partie,
        Utilisateur $utilisateur
    ): array
    {
        return DB::transaction(function () use (
            $partie,
            $utilisateur
        ): array {
            $partieVerrouillee = $this->recupererEtVerrouillerPartie(
                $partie->id
            );

            $this->verifierAutorisationContinuation(
                $partieVerrouillee,
                $utilisateur
            );

            $numeroNiveauSuivant = $this->determinerNumeroNiveauSuivant(
                $partieVerrouillee
            );

            $themeSuivant = $this->recupererThemeDuNiveauSuivant(
                $numeroNiveauSuivant
            );

            $this->verifierDeverrouillageNiveauSuivant(
                $utilisateur,
                $themeSuivant
            );

            $questions = $this->preparationNiveauService
                ->selectionnerQuestionsPourLeNiveau($themeSuivant);

            if (!$this->preparationNiveauService
                ->possedeSuffisammentDeQuestions(
                    $questions,
                    $numeroNiveauSuivant
                )
            ) {
                throw new PartieException(
                    'Il n’y a pas assez de questions pour ce niveau.'
                );
            }

            $nombreQuestions = $this->preparationNiveauService
                ->enregistrerQuestionsDuNiveau(
                    $partieVerrouillee,
                    $questions
                );

            $this->initialiserStatistiquesDuNouveauNiveau(
                $partieVerrouillee,
                $numeroNiveauSuivant
            );

            return [
                'message' => 'Niveau suivant démarré.',
                'partie' => $partieVerrouillee,
                'theme' => $themeSuivant->nom,
                'nombre_questions' => $nombreQuestions,
                'est_boss' => ReglesJeu::estNiveauBoss(
                    $numeroNiveauSuivant
                ),
            ];
        }, 5);
    }

    private function recupererEtVerrouillerPartie(
        int $partieId
    ): Partie
    {
        return Partie::query()
            ->whereKey($partieId)
            ->lockForUpdate()
            ->firstOrFail();
    }

    private function verifierAutorisationContinuation(
        Partie      $partie,
        Utilisateur $utilisateur
    ): void
    {
        if ($partie->utilisateur_id !== $utilisateur->id) {
            throw new PartieException(
                'Vous ne pouvez pas accéder à cette partie.',
                403
            );
        }

        if ($partie->est_rejeu) {
            throw new PartieException(
                'Un rejeu ne permet pas de passer au niveau suivant.'
            );
        }

        if ($partie->statut !== 'niveau_reussi') {
            throw new PartieException(
                'Le niveau actuel doit être réussi avant de continuer.'
            );
        }
    }

    private function determinerNumeroNiveauSuivant(
        Partie $partie
    ): int
    {
        $numeroNiveauSuivant = (int)$partie->niveau_actuel + 1;

        if ($numeroNiveauSuivant > ReglesJeu::NOMBRE_NIVEAUX) {
            throw new PartieException(
                'Il n’y a plus de niveau suivant.'
            );
        }

        return $numeroNiveauSuivant;
    }

    private function recupererThemeDuNiveauSuivant(
        int $numeroNiveauSuivant
    ): Theme
    {
        $theme = Theme::query()
            ->where('numero_niveau', $numeroNiveauSuivant)
            ->first();

        if (!$theme) {
            throw new PartieException(
                'Le thème suivant est introuvable.'
            );
        }

        return $theme;
    }

    private function verifierDeverrouillageNiveauSuivant(
        Utilisateur $utilisateur,
        Theme       $theme
    ): void
    {
        $progression = $utilisateur->progressionsNiveaux()
            ->where('theme_id', $theme->id)
            ->lockForUpdate()
            ->first();

        if (!$progression || !$progression->est_deverrouille) {
            throw new PartieException(
                'Le niveau suivant est encore verrouillé.',
                403
            );
        }
    }

    private function initialiserStatistiquesDuNouveauNiveau(
        Partie $partie,
        int    $numeroNiveau
    ): void
    {
        $partie->update([
            'niveau_actuel' => $numeroNiveau,
            'erreurs_niveau' => 0,
            'bonnes_reponses_niveau' => 0,
            'jokers_restants' =>
                ReglesJeu::determinerNombreJokersDuNiveau(
                    $numeroNiveau
                ),
            'statut' => 'en_cours',
            'date_fin' => null,
        ]);
    }
}
