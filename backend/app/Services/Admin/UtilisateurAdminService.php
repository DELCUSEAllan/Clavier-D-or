<?php

namespace App\Services\Admin;

use App\Exceptions\UtilisateurException;
use App\Models\Utilisateur;
use App\Services\Authentification\JetonService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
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
        Utilisateur $administrateur,
        Utilisateur $utilisateur,
        array       $donnees
    ): Utilisateur
    {
        return DB::transaction(function () use (
            $administrateur,
            $utilisateur,
            $donnees
        ): Utilisateur {
            $administrateurs = $this
                ->recupererEtVerrouillerAdministrateurs();

            $this->verifierDroitsAdministrateur(
                $administrateur,
                $administrateurs
            );

            $utilisateur = $this->recupererEtVerrouillerUtilisateur(
                $utilisateur->id
            );

            $retireDroitsAdministrateur =
                $utilisateur->est_admin
                && array_key_exists('est_admin', $donnees)
                && !(bool)$donnees['est_admin'];

            if ($retireDroitsAdministrateur) {
                $this->verifierPresenceAutreAdministrateur(
                    $administrateurs
                );
            }

            $utilisateur->update($donnees);

            return $utilisateur->refresh()
                ->loadCount('parties');
        }, 5);
    }

    public function supprimerCompteUtilisateur(
        Utilisateur $administrateur,
        Utilisateur $utilisateur
    ): void
    {
        DB::transaction(function () use (
            $administrateur,
            $utilisateur
        ): void {
            $administrateurs = $this
                ->recupererEtVerrouillerAdministrateurs();

            $this->verifierDroitsAdministrateur(
                $administrateur,
                $administrateurs
            );

            $utilisateur = $this->recupererEtVerrouillerUtilisateur(
                $utilisateur->id
            );

            if ($administrateur->is($utilisateur)) {
                throw new UtilisateurException(
                    'Vous ne pouvez pas supprimer votre propre compte.',
                    403
                );
            }

            if ($utilisateur->est_admin) {
                $this->verifierPresenceAutreAdministrateur(
                    $administrateurs
                );
            }

            $this->jetonService
                ->revoquerToutesLesSessionsUtilisateur($utilisateur);

            $this->supprimerSessionsWebUtilisateur($utilisateur);

            $this->supprimerDemandesReinitialisationMotDePasse(
                $utilisateur
            );

            $utilisateur->delete();
        }, 5);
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

    private function recupererEtVerrouillerAdministrateurs(): Collection
    {
        return Utilisateur::query()
            ->where('est_admin', true)
            ->orderBy('id')
            ->lockForUpdate()
            ->pluck('id');
    }

    private function recupererEtVerrouillerUtilisateur(
        int $utilisateurId
    ): Utilisateur {
        return Utilisateur::query()
            ->whereKey($utilisateurId)
            ->lockForUpdate()
            ->firstOrFail();
    }

    private function verifierDroitsAdministrateur(
        Utilisateur $administrateur,
        Collection $administrateurs
    ): void {
        if (!$administrateurs->contains($administrateur->id)) {
            throw new UtilisateurException(
                'Vous ne disposez plus des droits administrateur.',
                403
            );
        }
    }

    private function verifierPresenceAutreAdministrateur(
        Collection $administrateurs
    ): void {
        if ($administrateurs->count() <= 1) {
            throw new UtilisateurException(
                'L’application doit conserver au moins un administrateur.'
            );
        }
    }
}
