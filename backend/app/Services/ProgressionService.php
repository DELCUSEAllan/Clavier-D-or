<?php

namespace App\Services;

use App\Models\ProgressionNiveau;
use App\Models\Utilisateur;
use Illuminate\Support\Collection;

class ProgressionService
{
    private const NOMBRE_NIVEAUX = 6;
    private const NUMERO_NIVEAU_BOSS = 6;
    private const SCORE_MAXIMAL_NIVEAU = 7000;
    private const SCORE_MAXIMAL_BOSS = 20000;

    public function recupererProgressionUtilisateur(
        Utilisateur $utilisateur
    ): array {
        $progressions = $this->recupererProgressionsTrieesParNiveau(
            $utilisateur
        );

        return [
            'score_global' => (int)$utilisateur->meilleur_score,
            'score_maximal' => $this->calculerScoreMaximalGlobal(),
            'trophee_platine' => $this->aObtenuTropheePlatine(
                $progressions
            ),
            'progression' => $this->formaterProgressionsPourApi(
                $progressions
            ),
        ];
    }

    public function recupererProgressionsTrieesParNiveau(
        Utilisateur $utilisateur
    ): Collection {
        return $utilisateur
            ->progressionsNiveaux()
            ->with('theme')
            ->get()
            ->sortBy(
                fn(ProgressionNiveau $progression) =>
                $progression->theme->numero_niveau
            )
            ->values();
    }

    public function aObtenuTropheePlatine(
        Collection $progressions
    ): bool {
        if ($progressions->count() !== self::NOMBRE_NIVEAUX) {
            return false;
        }

        return $progressions->every(
            function (ProgressionNiveau $progression): bool {
                $numeroNiveau = (int)$progression->theme->numero_niveau;

                $scoreMaximal = $this->calculerScoreMaximalDuNiveau(
                    $numeroNiveau
                );

                return $progression->meilleur_score >= $scoreMaximal;
            }
        );
    }

    public function calculerScoreMaximalDuNiveau(
        int $numeroNiveau
    ): int {
        return $numeroNiveau === self::NUMERO_NIVEAU_BOSS
            ? self::SCORE_MAXIMAL_BOSS
            : self::SCORE_MAXIMAL_NIVEAU;
    }

    public function calculerScoreMaximalGlobal(): int
    {
        $nombreNiveauxClassiques = self::NOMBRE_NIVEAUX - 1;

        return ($nombreNiveauxClassiques * self::SCORE_MAXIMAL_NIVEAU)
            + self::SCORE_MAXIMAL_BOSS;
    }

    private function formaterProgressionsPourApi(
        Collection $progressions
    ): Collection {
        return $progressions->map(
            fn(ProgressionNiveau $progression): array => [
                'theme_id' => $progression->theme->id,
                'nom' => $progression->theme->nom,
                'numero_niveau' => $progression->theme->numero_niveau,
                'meilleur_score' => $progression->meilleur_score,
                'est_deverrouille' => $progression->est_deverrouille,
                'est_reussi' => $progression->reussi_le !== null,
                'reussi_le' => $progression->reussi_le,
            ]
        );
    }
}
