<?php

namespace App\Services\Statistiques;

use App\Models\Partie;
use App\Models\Theme;
use App\Models\Utilisateur;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

class HistoriqueService
{
    private const NOMBRE_PARTIES_PAR_PAGE = 20;

    private const STATUTS_HISTORIQUE = [
        'perdue',
        'gagnee',
        'abandonnee',
        'rejeu_reussi',
    ];

    public function __construct(
        private readonly StatistiquesPartieService $statistiquesPartieService
    ) {
    }

    public function recupererHistoriqueUtilisateur(
        Utilisateur $utilisateur
    ): array {
        $parties = $this->recupererPartiesTermineesAvecPagination(
            $utilisateur
        );

        $statistiques = $this->statistiquesPartieService
            ->calculerStatistiquesPartiesClassiques(
                $utilisateur,
                inclurePartiesAbandonnees: true
            );

        return [
            'statistiques' => [
                'score_global' => (int)$utilisateur->meilleur_score,
                ...$statistiques,
            ],
            'historique' => $this->formaterHistoriqueDesParties(
                $parties->getCollection()
            ),
            'pagination' => $this->recupererInformationsPagination(
                $parties
            ),
        ];
    }

    private function recupererPartiesTermineesAvecPagination(
        Utilisateur $utilisateur
    ): LengthAwarePaginator {
        return $utilisateur
            ->parties()
            ->whereIn('statut', self::STATUTS_HISTORIQUE)
            ->select([
                'id',
                'role',
                'niveau_actuel',
                'score_total',
                'questions_correctes_total',
                'statut',
                'est_rejeu',
                'created_at',
                'date_fin',
            ])
            ->orderByDesc('date_fin')
            ->orderByDesc('id')
            ->paginate(self::NOMBRE_PARTIES_PAR_PAGE);
    }

    private function formaterHistoriqueDesParties(
        Collection $parties
    ): Collection {
        $themes = $this->recupererNomsThemesParNiveau();

        return $parties->map(
            fn(Partie $partie): array => [
                'partie_id' => $partie->id,
                'role' => $partie->role,
                'niveau_atteint' => $partie->niveau_actuel,
                'theme' => $themes->get($partie->niveau_actuel),
                'score_total' => $partie->score_total,
                'questions_correctes' =>
                    $partie->questions_correctes_total,
                'statut' => $partie->statut,
                'est_rejeu' => $partie->est_rejeu,
                'date_debut' => $partie->created_at,
                'date_fin' => $partie->date_fin,
            ]
        );
    }

    private function recupererInformationsPagination(
        LengthAwarePaginator $parties
    ): array {
        return [
            'page_actuelle' => $parties->currentPage(),
            'derniere_page' => $parties->lastPage(),
            'par_page' => $parties->perPage(),
            'total' => $parties->total(),
        ];
    }

    public function recupererNomsThemesParNiveau(): Collection
    {
        return Theme::pluck('nom', 'numero_niveau');
    }
}
