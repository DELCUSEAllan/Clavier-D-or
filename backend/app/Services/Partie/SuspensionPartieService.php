<?php

namespace App\Services\Partie;

use App\Models\Partie;

class SuspensionPartieService
{
    private const STATUT_EN_PAUSE = 'en_pause';
    private const STATUT_NIVEAU_REUSSI = 'niveau_reussi';

    public function mettreEnPausePartiePrincipale(
        Partie $partie
    ): void
    {
        if ($partie->est_rejeu) {
            return;
        }

        if ($partie->statut !== self::STATUT_NIVEAU_REUSSI) {
            return;
        }

        $partie->update([
            'statut' => self::STATUT_EN_PAUSE,
        ]);
    }

    public function restaurerPartiePrincipaleApresRejeu(
        Partie $rejeu
    ): void
    {
        if (!$rejeu->est_rejeu) {
            return;
        }

        $partieEnPause = Partie::query()
            ->where('utilisateur_id', $rejeu->utilisateur_id)
            ->where('est_rejeu', false)
            ->where('statut', self::STATUT_EN_PAUSE)
            ->lockForUpdate()
            ->first();

        if (!$partieEnPause) {
            return;
        }

        $partieEnPause->update([
            'statut' => self::STATUT_NIVEAU_REUSSI,
        ]);
    }
}
