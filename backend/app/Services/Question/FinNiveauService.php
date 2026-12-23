<?php

namespace App\Services\Question;

use App\Models\Partie;
use App\Models\Theme;
use App\Models\Utilisateur;
use App\Regles\ReglesJeu;
use App\Services\Partie\SuspensionPartieService;
use App\Services\Progression\ProgressionService;
use App\Services\Progression\ScoreService;

class FinNiveauService
{
    public function __construct(
        private readonly ScoreService $scoreService,
        private readonly SuspensionPartieService $suspensionPartieService,
        private readonly ProgressionService      $progressionService
    ) {
    }

    public function traiterFinNiveauSiNecessaire(
        Partie $partie
    ): array
    {
        $numeroNiveau = (int) $partie->niveau_actuel;

        $nombreBonnesReponses = (int) $partie->bonnes_reponses_niveau;

        $scoreNiveau = ReglesJeu::calculerScoreDuNiveau(
            $nombreBonnesReponses
        );

        $defaiteImmediate = $this->aEpuiseToutesSesVies($partie);

        $niveauTermine = $defaiteImmediate
            || $this->aReponduAToutesLesQuestions($partie);

        $utilisateur = $partie->utilisateur()
            ->lockForUpdate()
            ->firstOrFail();

        $scoreGlobal = (int) $utilisateur->meilleur_score;

        if (!$niveauTermine) {
            return [
                'niveau_termine' => false,
                'niveau_reussi' => null,
                'mention' => null,
                'score_niveau' => $scoreNiveau,
                'meilleur_score_niveau' => null,
                'score_global' => $scoreGlobal,
                'trophee_platine_debloque' => false,
            ];
        }

        $niveauReussi = !$defaiteImmediate
            && $nombreBonnesReponses >= ReglesJeu::calculerNombreBonnesReponsesRequises(
                $numeroNiveau
            );

        // Vérifie si le joueur possédait déjà le trophée.
        $avaitTropheePlatine = $this->possedeTropheePlatine(
            $utilisateur
        );

        $meilleurScoreNiveau = $this->mettreAJourProgressionDuNiveau(
            $utilisateur,
            $numeroNiveau,
            $scoreNiveau,
            $niveauReussi
        );

        if ($meilleurScoreNiveau !== null) {
            $scoreGlobal = $this->scoreService
                ->synchroniserScoreGlobal($utilisateur);
        }

        if ($niveauReussi && !ReglesJeu::estNiveauBoss($numeroNiveau)) {
            $this->deverrouillerNiveauSuivant(
                $utilisateur,
                $numeroNiveau
            );
        }

        // Détecte uniquement la première obtention du trophée.
        $tropheePlatineDebloque = !$avaitTropheePlatine
            && $this->possedeTropheePlatine($utilisateur);


        $this->mettreAJourStatutDeLaPartie(
            $partie,
            $niveauReussi
        );

        $mention = $this->determinerMentionFinNiveau(
            $partie,
            $scoreNiveau
        );

        return [
            'niveau_termine' => true,
            'niveau_reussi' => $niveauReussi,
            'mention' => $mention,
            'score_niveau' => $scoreNiveau,
            'meilleur_score_niveau' => $meilleurScoreNiveau,
            'score_global' => $scoreGlobal,
            'trophee_platine_debloque' => $tropheePlatineDebloque,
        ];
    }

    private function aEpuiseToutesSesVies(
        Partie $partie
    ): bool
    {
        return ReglesJeu::calculerNombreViesRestantes(
                (int) $partie->niveau_actuel,
                (int) $partie->erreurs_niveau
            ) === 0;
    }

    private function aReponduAToutesLesQuestions(
        Partie $partie
    ): bool
    {
        return !$partie->questionsPosees()
            ->whereNull('est_correcte')
            ->exists();
    }

    private function mettreAJourProgressionDuNiveau(
        Utilisateur $utilisateur,
        int $numeroNiveau,
        int $scoreNiveau,
        bool $niveauReussi
    ): ?int
    {
        $theme = Theme::query()
            ->where('numero_niveau', $numeroNiveau)
            ->firstOrFail();

        $progression = $utilisateur->progressionsNiveaux()
            ->where('theme_id', $theme->id)
            ->lockForUpdate()
            ->first();

        if (!$progression) {
            return null;
        }

        $progression->meilleur_score = max(
            (int) $progression->meilleur_score,
            $scoreNiveau
        );

        if ($niveauReussi && $progression->reussi_le === null) {
            $progression->reussi_le = now();
        }

        $progression->save();

        return (int) $progression->meilleur_score;
    }

    private function deverrouillerNiveauSuivant(
        Utilisateur $utilisateur,
        int $numeroNiveauActuel
    ): void
    {
        $numeroNiveauSuivant = $numeroNiveauActuel + 1;

        $themeSuivant = Theme::query()
            ->where('numero_niveau', $numeroNiveauSuivant)
            ->first();

        if (!$themeSuivant) {
            return;
        }

        $utilisateur->progressionsNiveaux()
            ->where('theme_id', $themeSuivant->id)
            ->update([
                'est_deverrouille' => true,
            ]);
    }

    private function mettreAJourStatutDeLaPartie(
        Partie $partie,
        bool $niveauReussi
    ): void
    {
        $estBoss = ReglesJeu::estNiveauBoss(
            (int) $partie->niveau_actuel
        );

        $partie->statut = match (true) {
            !$niveauReussi => 'perdue',
            (bool) $partie->est_rejeu => 'rejeu_reussi',
            $estBoss => 'gagnee',
            default => 'niveau_reussi',
        };

        if ($partie->statut !== 'niveau_reussi') {
            $partie->date_fin = now();
        }

        $partie->save();

        if ($partie->est_rejeu) {
            $this->suspensionPartieService
                ->restaurerPartiePrincipaleApresRejeu($partie);
        }
    }

    private function determinerMentionFinNiveau(
        Partie $partie,
        int $scoreNiveau
    ): string
    {
        $numeroNiveau = (int) $partie->niveau_actuel;

        $estBoss = ReglesJeu::estNiveauBoss($numeroNiveau);

        $scoreParfait = $scoreNiveau
            === ReglesJeu::calculerScoreMaximalDuNiveau($numeroNiveau);

        return match ($partie->statut) {
            'perdue' => $estBoss
                ? 'Le boss t’a vaincu. Retente ta chance plus tard.'
                : 'Niveau échoué. Retente ta chance plus tard.',

            'rejeu_reussi' => $scoreParfait
                ? 'Félicitations, tu as obtenu un score parfait !'
                : 'Bravo, tu as réussi ce niveau !',

            'gagnee' => $scoreParfait
                ? 'Bravo, tu as vaincu le boss avec un score parfait '
                : 'Tu as vaincu le boss et remporté le Clavier d’Or',

            'niveau_reussi' => $this->determinerMentionNiveauClassique(
                (int) $partie->bonnes_reponses_niveau
            ),
        };
    }

    private function determinerMentionNiveauClassique(
        int $nombreBonnesReponses
    ): string
    {
        return match ($nombreBonnesReponses) {
            ReglesJeu::NOMBRE_QUESTIONS_NIVEAU =>
            'Bravo, tu as passé ce niveau aisément.',

            ReglesJeu::NOMBRE_QUESTIONS_NIVEAU - 1 =>
            'Bien joué, tu t’en sors bien !',

            default =>
            'Tu as eu chaud, tu as passé le niveau tout juste.',
        };
    }

    private function possedeTropheePlatine(
        Utilisateur $utilisateur
    ): bool
    {
        $progressions = $this->progressionService
            ->recupererProgressionsTrieesParNiveau($utilisateur);

        return $this->progressionService
            ->aObtenuTropheePlatine($progressions);
    }
}
