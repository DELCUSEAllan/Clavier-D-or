<?php

namespace App\Services\Authentification;

use App\Models\Utilisateur;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Laravel\Sanctum\PersonalAccessToken;

class JetonService
{
    private const DUREE_ACCES_MINUTES = 15;
    private const DUREE_ACTUALISATION_JOURS = 30;

    public function creerJetonsNouvelleSession(
        Utilisateur $utilisateur
    ): array
    {
        return DB::transaction(function () use ($utilisateur): array {
            $identifiantSession = (string)Str::uuid();

            return $this->genererPaireJetons(
                $utilisateur,
                $identifiantSession
            );
        });
    }

    public function renouvelerJetonsSessionActuelle(
        Utilisateur $utilisateur
    ): ?array
    {
        $jetonActuel = $utilisateur->currentAccessToken();

        if (!$this->estJetonActualisationValide($jetonActuel)) {
            return null;
        }

        return DB::transaction(function () use (
            $utilisateur,
            $jetonActuel
        ): ?array {
            $jetonVerrouille = $utilisateur->tokens()
                ->whereKey($jetonActuel->id)
                ->lockForUpdate()
                ->first();

            if (!$this->estJetonActualisationValide($jetonVerrouille)) {
                return null;
            }

            $identifiantSession = Str::after(
                $jetonVerrouille->name,
                'refresh:'
            );

            $this->supprimerJetonsDeLaSession(
                $utilisateur,
                $identifiantSession
            );

            return $this->genererPaireJetons(
                $utilisateur,
                $identifiantSession
            );
        }, 5);
    }

    public function revoquerJetonsSessionActuelle(
        Utilisateur $utilisateur
    ): void
    {
        $jetonActuel = $utilisateur->currentAccessToken();

        if (!$jetonActuel instanceof PersonalAccessToken) {
            return;
        }

        if (!str_contains($jetonActuel->name, ':')) {
            $jetonActuel->delete();

            return;
        }

        $identifiantSession = Str::after(
            $jetonActuel->name,
            ':'
        );

        $this->supprimerJetonsDeLaSession(
            $utilisateur,
            $identifiantSession
        );
    }

    public function revoquerToutesLesSessionsUtilisateur(
        Utilisateur $utilisateur
    ): void
    {
        $utilisateur->tokens()->delete();
    }

    private function estJetonActualisationValide(
        mixed $jeton
    ): bool
    {
        return $jeton instanceof PersonalAccessToken
            && str_starts_with($jeton->name, 'refresh:')
            && Str::after($jeton->name, 'refresh:') !== ''
            && in_array('refresh', $jeton->abilities ?? [], true)
            && $jeton->expires_at !== null
            && $jeton->expires_at->isFuture();
    }

    private function supprimerJetonsDeLaSession(
        Utilisateur $utilisateur,
        string      $identifiantSession
    ): void
    {
        $utilisateur->tokens()
            ->whereIn('name', [
                "access:$identifiantSession",
                "refresh:$identifiantSession",
            ])
            ->delete();
    }

    private function genererPaireJetons(
        Utilisateur $utilisateur,
        string      $identifiantSession
    ): array
    {
        $expirationAcces = now()->addMinutes(
            self::DUREE_ACCES_MINUTES
        );

        $expirationActualisation = now()->addDays(
            self::DUREE_ACTUALISATION_JOURS
        );

        $jetonAcces = $utilisateur->createToken(
            "access:$identifiantSession",
            ['access'],
            $expirationAcces
        )->plainTextToken;

        $jetonActualisation = $utilisateur->createToken(
            "refresh:$identifiantSession",
            ['refresh'],
            $expirationActualisation
        )->plainTextToken;

        return [
            'type' => 'Bearer',
            'jeton_acces' => $jetonAcces,
            'jeton_actualisation' => $jetonActualisation,
            'expiration_acces' => $expirationAcces->toIso8601String(),
            'expiration_actualisation' =>
                $expirationActualisation->toIso8601String(),
        ];
    }
}
