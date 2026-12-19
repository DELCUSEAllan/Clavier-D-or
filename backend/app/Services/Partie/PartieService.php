<?php

namespace App\Services\Partie;

use App\Exceptions\PartieException;
use App\Models\Partie;
use App\Models\Theme;
use App\Models\Utilisateur;
use Illuminate\Support\Facades\DB;

class PartieService
{
    private const STATUTS_PARTIE_ACTIVE = [
        'en_cours',
        'niveau_reussi',
    ];

    public function __construct(
        private readonly SuspensionPartieService $suspensionPartieService
    ) {
    }

    public function recupererPartieActuelleDuJoueur(
        Utilisateur $utilisateur
    ): array
    {
        $partie = $utilisateur->parties()
            ->whereIn('statut', self::STATUTS_PARTIE_ACTIVE)
            ->latest('id')
            ->first();

        if (!$partie) {
            return [
                'message' => 'Aucune partie en cours.',
                'partie' => null,
            ];
        }

        return [
            'partie' => $partie,

            'theme' => $this->recupererNomThemeActuel(
                (int)$partie->niveau_actuel
            ),

            'action_attendue' => $this->determinerActionAttendue(
                $partie
            ),
        ];
    }

    public function abandonnerPartieDuJoueur(
        Partie $partie,
        int    $utilisateurId
    ): Partie
    {
        return DB::transaction(function () use (
            $partie,
            $utilisateurId
        ): Partie {
            $partieVerrouillee = Partie::query()
                ->whereKey($partie->id)
                ->lockForUpdate()
                ->firstOrFail();

            $this->verifierAutorisationAbandon(
                $partieVerrouillee,
                $utilisateurId
            );

            $partieVerrouillee->update([
                'statut' => 'abandonnee',
                'date_fin' => now(),
            ]);

            if ($partieVerrouillee->est_rejeu) {
                $this->suspensionPartieService
                    ->restaurerPartiePrincipaleApresRejeu(
                        $partieVerrouillee
                    );
            }

            return $partieVerrouillee;
        }, 5);
    }

    private function verifierAutorisationAbandon(
        Partie $partie,
        int    $utilisateurId
    ): void
    {
        if ($partie->utilisateur_id !== $utilisateurId) {
            throw new PartieException(
                'Vous ne pouvez pas abandonner cette partie.',
                403
            );
        }

        if (!in_array(
            $partie->statut,
            self::STATUTS_PARTIE_ACTIVE,
            true
        )) {
            throw new PartieException(
                'Cette partie ne peut plus être abandonnée.'
            );
        }
    }

    private function recupererNomThemeActuel(
        int $numeroNiveau
    ): ?string
    {
        return Theme::query()
            ->where('numero_niveau', $numeroNiveau)
            ->value('nom');
    }

    private function determinerActionAttendue(
        Partie $partie
    ): string
    {
        return $partie->statut === 'niveau_reussi'
            ? 'continuer'
            : 'reprendre';
    }
}
