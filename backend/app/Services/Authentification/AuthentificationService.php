<?php

namespace App\Services\Authentification;

use App\Models\Theme;
use App\Models\Utilisateur;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthentificationService
{
    private const PREMIER_NIVEAU = 1;

    public function __construct(
        private readonly JetonService $jetonService
    ) {
    }

    public function inscrireNouvelUtilisateur(
        array $donneesInscription
    ): array {
        return DB::transaction(function () use ($donneesInscription): array {
            $utilisateur = Utilisateur::create($donneesInscription);

            $this->initialiserProgressionNouvelUtilisateur(
                $utilisateur
            );

            $jetons = $this->jetonService
                ->creerJetonsNouvelleSession($utilisateur);

            return [
                'utilisateur' => $utilisateur,
                'authentification' => $jetons,
            ];
        });
    }

    public function verifierIdentifiantsUtilisateur(
        string $email,
        string $motDePasse
    ): ?Utilisateur {
        $utilisateur = Utilisateur::query()
            ->where('email', $email)
            ->first();

        if (!$utilisateur) {
            return null;
        }

        if (!Hash::check($motDePasse, $utilisateur->mot_de_passe)) {
            return null;
        }

        return $utilisateur;
    }

    private function initialiserProgressionNouvelUtilisateur(
        Utilisateur $utilisateur
    ): void {
        $themes = Theme::query()
            ->orderBy('numero_niveau')
            ->get();

        foreach ($themes as $theme) {
            $utilisateur->progressionsNiveaux()->create([
                'theme_id' => $theme->id,
                'meilleur_score' => 0,
                'est_deverrouille' =>
                    (int)$theme->numero_niveau === self::PREMIER_NIVEAU,
            ]);
        }
    }
}
