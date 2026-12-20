<?php

namespace App\Services\Statistiques;

use App\Models\Utilisateur;
use App\Regles\ReglesJeu;
use App\Services\Progression\ProgressionService;
use Illuminate\Support\Collection;

class BilanPdfService
{
    private const NOMBRE_MAXIMAL_PARTIES_HISTORIQUE = 50;

    public function __construct(
        private readonly ProgressionService        $progressionService,
        private readonly HistoriqueService         $historiqueService,
        private readonly StatistiquesPartieService $statistiquesPartieService
    )
    {
    }

    public function preparerDonneesBilanUtilisateur(
        Utilisateur $utilisateur
    ): array
    {
        $progressions = $this->progressionService
            ->recupererProgressionsTrieesParNiveau($utilisateur);

        $tropheePlatine = $this->progressionService
            ->aObtenuTropheePlatine($progressions);

        $statistiques = $this->statistiquesPartieService
            ->calculerStatistiquesPartiesClassiques($utilisateur);

        $parties = $this->recupererDernieresPartiesClassiques(
            $utilisateur
        );

        $themes = $this->historiqueService
            ->recupererNomsThemesParNiveau();

        $historiqueTronque =
            $statistiques['nombre_parties'] > $parties->count();

        $scoreMaximalGlobal = ReglesJeu::calculerScoreMaximalGlobal();

        $pourcentageScoreGlobal = $scoreMaximalGlobal > 0
            ? min(100, max(0, round(
                (int)$utilisateur->meilleur_score / $scoreMaximalGlobal * 100,
                1
            )))
            : 0;

        $scoresMaximauxParNiveau = $progressions->mapWithKeys(
            function ($progression): array {
                $numeroNiveau = (int)$progression->theme->numero_niveau;

                return [
                    $numeroNiveau =>
                        ReglesJeu::calculerScoreMaximalDuNiveau($numeroNiveau),
                ];
            }
        );

        return [
            'utilisateur' => $utilisateur,
            'progressions' => $progressions,
            'scoreGlobal' => (int)$utilisateur->meilleur_score,
            'scoreMaximalGlobal' => $scoreMaximalGlobal,
            'pourcentageScoreGlobal' => $pourcentageScoreGlobal,
            'scoresMaximauxParNiveau' => $scoresMaximauxParNiveau,
            'tropheePlatine' => $tropheePlatine,
            'parties' => $parties,
            'themes' => $themes,
            'statistiques' => $statistiques,
            'limiteHistorique' => self::NOMBRE_MAXIMAL_PARTIES_HISTORIQUE,
            'historiqueTronque' => $historiqueTronque,
            'dateGeneration' => now(),
        ];
    }

    private function recupererDernieresPartiesClassiques(
        Utilisateur $utilisateur
    ): Collection
    {
        return $utilisateur
            ->parties()
            ->where('est_rejeu', false)
            ->whereIn('statut', ['perdue', 'gagnee'])
            ->select([
                'id',
                'role',
                'niveau_actuel',
                'score_total',
                'statut',
                'date_fin',
            ])
            ->orderByDesc('date_fin')
            ->orderByDesc('id')
            ->limit(self::NOMBRE_MAXIMAL_PARTIES_HISTORIQUE)
            ->get();
    }
}
