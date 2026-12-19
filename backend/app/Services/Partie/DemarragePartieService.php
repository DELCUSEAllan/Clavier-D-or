<?php

namespace App\Services\Partie;

use App\Exceptions\PartieException;
use App\Models\Partie;
use App\Models\Theme;
use App\Models\Utilisateur;
use App\Regles\ReglesJeu;
use Illuminate\Support\Facades\DB;

class DemarragePartieService
{
    public function __construct(
        private readonly PreparationNiveauService $preparationNiveauService,
        private readonly SuspensionPartieService  $suspensionPartieService
    )
    {
    }

    public function demarrerNouvellePartie(
        int   $utilisateurId,
        array $donnees
    ): array
    {
        return DB::transaction(function () use (
            $utilisateurId,
            $donnees
        ): array {
            $utilisateur = $this->recupererEtVerrouillerUtilisateur(
                $utilisateurId
            );

            $estRejeu = (bool)($donnees['est_rejeu'] ?? false);

            $partieActive = $this->recupererPartieActiveDuJoueur(
                $utilisateur
            );

            $this->verifierAutorisationDemarrage(
                $partieActive,
                $estRejeu,
                $donnees
            );

            $numeroNiveau = $this->determinerNiveauDeDepart(
                $utilisateur,
                $donnees
            );

            $theme = $this->recupererThemeDuNiveau(
                $numeroNiveau
            );

            $this->verifierAccesAuNiveau(
                $utilisateur,
                $theme
            );

            $questions = $this->preparationNiveauService
                ->selectionnerQuestionsPourLeNiveau($theme);

            if (!$this->preparationNiveauService
                ->possedeSuffisammentDeQuestions(
                    $questions,
                    $numeroNiveau
                )
            ) {
                throw new PartieException(
                    'Il n’y a pas assez de questions pour démarrer le niveau.'
                );
            }

            // Ne pas abandonner la partie avant les vérifications.
            if ($estRejeu && $partieActive) {
                $this->preparerPartieActiveAvantRejeu(
                    $partieActive
                );
            }

            $partie = $this->creerNouvellePartie(
                $utilisateur,
                $donnees['role'],
                $numeroNiveau,
                $estRejeu
            );

            $nombreQuestions = $this->preparationNiveauService
                ->enregistrerQuestionsDuNiveau(
                    $partie,
                    $questions
                );

            return [
                'message' => $estRejeu
                    ? 'Rejeu démarré.'
                    : 'Partie démarrée.',
                'partie' => $partie,
                'theme' => $theme->nom,
                'nombre_questions' => $nombreQuestions,
                'est_boss' => ReglesJeu::estNiveauBoss($numeroNiveau),
            ];
        }, 5);
    }

    private function recupererEtVerrouillerUtilisateur(
        int $utilisateurId
    ): Utilisateur
    {
        return Utilisateur::query()
            ->whereKey($utilisateurId)
            ->lockForUpdate()
            ->firstOrFail();
    }

    private function recupererPartieActiveDuJoueur(
        Utilisateur $utilisateur
    ): ?Partie
    {
        return $utilisateur->parties()
            ->whereIn('statut', [
                'en_cours',
                'niveau_reussi',
            ])
            ->lockForUpdate()
            ->first();
    }

    private function verifierAutorisationDemarrage(
        ?Partie $partieActive,
        bool    $estRejeu,
        array   $donnees
    ): void
    {
        if (!$partieActive) {
            return;
        }

        if (!$estRejeu) {
            throw new PartieException(
                'Une partie est déjà en cours.',
                409,
                [
                    'partie' => $partieActive,
                    'action_attendue' =>
                        $partieActive->statut === 'niveau_reussi'
                            ? 'continuer'
                            : 'reprendre',
                ]
            );
        }

        if (
            !$partieActive->est_rejeu
            && $partieActive->statut === 'niveau_reussi'
        ) {
            return;
        }

        $this->verifierConfirmationAbandonAvantRejeu(
            $partieActive,
            $donnees
        );
    }

    private function verifierConfirmationAbandonAvantRejeu(
        Partie $partieActive,
        array  $donnees
    ): void
    {
        $partieConfirmee = (int)(
            $donnees['partie_a_abandonner'] ?? 0
        );

        $niveauConfirme = (int)(
            $donnees['niveau_a_abandonner'] ?? 0
        );

        $confirmationValide =
            $partieConfirmee === (int)$partieActive->id
            && $niveauConfirme === (int)$partieActive->niveau_actuel;

        if (!$confirmationValide) {
            throw new PartieException(
                'Une partie est en cours. Confirme son abandon pour rejouer ce niveau.',
                409,
                [
                    'confirmation_requise' => true,
                    'partie_id' => $partieActive->id,
                    'niveau_actuel' => $partieActive->niveau_actuel,
                    'statut_partie' => $partieActive->statut,
                ]
            );
        }
    }

    private function determinerNiveauDeDepart(
        Utilisateur $utilisateur,
        array       $donnees
    ): int
    {
        if (isset($donnees['numero_niveau'])) {
            return (int)$donnees['numero_niveau'];
        }

        $numeroNiveau = Theme::query()
            ->whereIn(
                'id',
                $utilisateur->progressionsNiveaux()
                    ->select('theme_id')
                    ->where('est_deverrouille', true)
                    ->whereNull('reussi_le')
            )
            ->orderByDesc('numero_niveau')
            ->value('numero_niveau');

        if ($numeroNiveau === null) {
            throw new PartieException(
                'Tous les niveaux disponibles ont été réussis. Consulte ta progression pour améliorer tes scores.'
            );
        }

        return (int)$numeroNiveau;
    }

    private function recupererThemeDuNiveau(
        int $numeroNiveau
    ): Theme
    {
        $theme = Theme::query()
            ->where('numero_niveau', $numeroNiveau)
            ->first();

        if (!$theme) {
            throw new PartieException(
                'Le thème demandé est introuvable.'
            );
        }

        return $theme;
    }

    private function verifierAccesAuNiveau(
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
                'Ce niveau est encore verrouillé.',
                403
            );
        }

        $scoreMaximal = ReglesJeu::calculerScoreMaximalDuNiveau(
            (int)$theme->numero_niveau
        );

        if ($progression->meilleur_score >= $scoreMaximal) {
            throw new PartieException(
                'Tu as déjà obtenu le score maximal à ce niveau.',
                403
            );
        }
    }

    private function abandonnerPartieAvantRejeu(
        Partie $partie
    ): void
    {
        $partie->update([
            'statut' => 'abandonnee',
            'date_fin' => now(),
        ]);
    }

    private function creerNouvellePartie(
        Utilisateur $utilisateur,
        string      $role,
        int         $numeroNiveau,
        bool        $estRejeu
    ): Partie
    {
        return $utilisateur->parties()->create([
            'role' => $role,
            'est_rejeu' => $estRejeu,
            'niveau_actuel' => $numeroNiveau,
            'erreurs_niveau' => 0,
            'bonnes_reponses_niveau' => 0,

            'jokers_restants' =>
                ReglesJeu::determinerNombreJokersDuNiveau(
                    $numeroNiveau
                ),

            'score_total' => 0,
            'questions_correctes_total' => 0,
            'statut' => 'en_cours',
        ]);
    }

    private function preparerPartieActiveAvantRejeu(
        Partie $partieActive
    ): void {
        if (
            !$partieActive->est_rejeu
            && $partieActive->statut === 'niveau_reussi'
        ) {
            $this->suspensionPartieService
                ->mettreEnPausePartiePrincipale($partieActive);

            return;
        }

        $this->abandonnerPartieAvantRejeu($partieActive);
    }
}
