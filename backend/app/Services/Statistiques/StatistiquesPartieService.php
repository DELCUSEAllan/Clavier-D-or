<?php

namespace App\Services\Statistiques;

use App\Models\Utilisateur;

class StatistiquesPartieService
{
    public function calculerStatistiquesPartiesClassiques(
        Utilisateur $utilisateur,
        bool        $inclurePartiesAbandonnees = false
    ): array
    {
        $statutsAutorises = ['perdue', 'gagnee'];

        if ($inclurePartiesAbandonnees) {
            $statutsAutorises[] = 'abandonnee';
        }

        $statistiques = $utilisateur
            ->parties()
            ->where('est_rejeu', false)
            ->whereIn('statut', $statutsAutorises)
            ->selectRaw('COUNT(*) AS nombre_parties')
            ->selectRaw("
                COALESCE(
                    SUM(CASE WHEN statut = 'gagnee' THEN 1 ELSE 0 END),
                    0
                ) AS victoires
            ")
            ->selectRaw("
                COALESCE(
                    SUM(CASE WHEN statut = 'perdue' THEN 1 ELSE 0 END),
                    0
                ) AS defaites
            ")
            ->selectRaw("
                COALESCE(MAX(score_total), 0)
                AS meilleur_score_partie
            ")
            ->selectRaw("
                COALESCE(MAX(niveau_actuel), 0)
                AS niveau_maximal_atteint
            ")
            ->first();

        return [
            'nombre_parties' => (int)$statistiques->nombre_parties,
            'victoires' => (int)$statistiques->victoires,
            'defaites' => (int)$statistiques->defaites,
            'meilleur_score_partie' =>
                (int)$statistiques->meilleur_score_partie,
            'niveau_maximal_atteint' =>
                (int)$statistiques->niveau_maximal_atteint,
        ];
    }
}
