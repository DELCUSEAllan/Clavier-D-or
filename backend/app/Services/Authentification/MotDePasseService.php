<?php

namespace App\Services\Authentification;

use App\Models\Utilisateur;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;

class MotDePasseService
{
    public function __construct(
        private readonly JetonService $jetonService
    )
    {
    }

    public function envoyerLienReinitialisationMotDePasse(
        string $email
    ): void
    {
        Password::sendResetLink([
            'email' => $email,
        ]);
    }

    public function reinitialiserMotDePasseUtilisateur(
        array $donneesReinitialisation
    ): bool
    {
        $statutReinitialisation = Password::reset(
            $donneesReinitialisation,
            function (
                Utilisateur $utilisateur,
                string      $nouveauMotDePasse
            ): void {
                $this->modifierMotDePasseEtRevoquerJetons(
                    $utilisateur,
                    $nouveauMotDePasse
                );
            }
        );

        return $statutReinitialisation === Password::PasswordReset;
    }

    private function modifierMotDePasseEtRevoquerJetons(
        Utilisateur $utilisateur,
        string      $nouveauMotDePasse
    ): void
    {
        DB::transaction(function () use (
            $utilisateur,
            $nouveauMotDePasse
        ): void {
            $utilisateur->mot_de_passe = $nouveauMotDePasse;
            $utilisateur->save();

            $this->jetonService
                ->revoquerToutesLesSessionsUtilisateur($utilisateur);
        });
    }
}
