<?php

namespace App\Services\Progression;

use App\Models\ProgressionNiveau;
use App\Models\Utilisateur;
use App\Regles\ReglesJeu;
use Illuminate\Support\Collection;

class ProgressionService
{
    public function recupererProgressionUtilisateur(
        Utilisateur $utilisateur
    ): array {
        $progressions = $this->recupererProgressionsTrieesParNiveau(
            $utilisateur
        );

        return [
            'score_global' => (int)$utilisateur->meilleur_score,
            'score_maximal' => ReglesJeu::calculerScoreMaximalGlobal(),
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
        if ($progressions->count() !== ReglesJeu::NOMBRE_NIVEAUX) {
            return false;
        }

        return $progressions->every(
            function (ProgressionNiveau $progression): bool {
                $numeroNiveau = (int)$progression->theme->numero_niveau;

                $scoreMaximal = ReglesJeu::calculerScoreMaximalDuNiveau(
                    $numeroNiveau
                );

                return $progression->meilleur_score >= $scoreMaximal;
            }
        );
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
