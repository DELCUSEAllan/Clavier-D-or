<?php

namespace App\Services\Admin;

use App\Models\Utilisateur;
use App\Services\Authentification\JetonService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class UtilisateurAdminService
{
    private const UTILISATEURS_PAR_PAGE = 20;

    private const INFORMATIONS_UTILISATEUR = [
        'id',
        'pseudo',
        'email',
        'email_verifie_le',
        'meilleur_score',
        'est_admin',
        'created_at',
    ];

    public function __construct(
        private readonly JetonService $jetonService
    )
    {
    }

    public function recupererUtilisateursAvecNombreDeParties(): LengthAwarePaginator
    {
        return Utilisateur::query()
            ->select(self::INFORMATIONS_UTILISATEUR)
            ->withCount('parties')
            ->orderBy('pseudo')
            ->paginate(self::UTILISATEURS_PAR_PAGE);
    }

    public function modifierInformationsUtilisateur(
        Utilisateur $utilisateur,
        array       $donnees
    ): Utilisateur
    {
        $utilisateur->update($donnees);

        return $utilisateur->refresh()
            ->loadCount('parties');
    }

    public function supprimerCompteUtilisateur(
        Utilisateur $utilisateur
    ): void
    {
        DB::transaction(function () use ($utilisateur): void {
            $this->jetonService
                ->revoquerToutesLesSessionsUtilisateur($utilisateur);

            $this->supprimerSessionsWebUtilisateur(
                $utilisateur
            );

            $this->supprimerDemandesReinitialisationMotDePasse(
                $utilisateur
            );

            $utilisateur->delete();
        });
    }

    private function supprimerSessionsWebUtilisateur(
        Utilisateur $utilisateur
    ): void
    {
        DB::table('sessions')
            ->where('user_id', $utilisateur->id)
            ->delete();
    }

    private function supprimerDemandesReinitialisationMotDePasse(
        Utilisateur $utilisateur
    ): void
    {
        DB::table('password_reset_tokens')
            ->where('email', $utilisateur->email)
            ->delete();
    }
}
