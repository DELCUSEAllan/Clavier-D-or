<?php

namespace App\Services\Admin;

use App\Models\Partie;
use App\Models\Question;
use App\Models\Utilisateur;

class TableauDeBordService
{
    public function recupererStatistiquesTableauDeBord(): array
    {
        return [
            ...$this->calculerStatistiquesUtilisateurs(),
            'questions' => $this->compterQuestionsDisponibles(),
            ...$this->calculerStatistiquesParties(),
        ];
    }

    private function calculerStatistiquesUtilisateurs(): array
    {
        $statistiquesUtilisateurs = Utilisateur::query()
            ->selectRaw("
                COUNT(CASE WHEN est_admin = 0 THEN 1 END)
                AS joueurs
            ")
            ->selectRaw("
                COUNT(CASE WHEN est_admin = 1 THEN 1 END)
                AS administrateurs
            ")
            ->first();

        return [
            'joueurs' => (int)$statistiquesUtilisateurs->joueurs,
            'administrateurs' =>
                (int)$statistiquesUtilisateurs->administrateurs,
        ];
    }

    private function compterQuestionsDisponibles(): int
    {
        return Question::count();
    }

    private function calculerStatistiquesParties(): array
    {
        $statistiquesParties = Partie::query()
            ->selectRaw("
                COUNT(CASE
                    WHEN est_rejeu = 0 THEN 1
                END) AS parties
            ")
            ->selectRaw("
                COUNT(CASE
                    WHEN est_rejeu = 0
                    AND statut IN ('en_cours', 'niveau_reussi')
                    THEN 1
                END) AS parties_en_cours
            ")
            ->selectRaw("
                COUNT(CASE
                    WHEN est_rejeu = 0
                    AND statut = 'gagnee'
                    THEN 1
                END) AS victoires
            ")
            ->selectRaw("
                COUNT(CASE
                    WHEN est_rejeu = 0
                    AND statut = 'perdue'
                    THEN 1
                END) AS defaites
            ")
            ->selectRaw("
                COUNT(CASE
                    WHEN est_rejeu = 1 THEN 1
                END) AS rejeux
            ")
            ->first();

        return [
            'parties' => (int)$statistiquesParties->parties,
            'parties_en_cours' =>
                (int)$statistiquesParties->parties_en_cours,
            'victoires' => (int)$statistiquesParties->victoires,
            'defaites' => (int)$statistiquesParties->defaites,
            'rejeux' => (int)$statistiquesParties->rejeux,
        ];
    }
}
