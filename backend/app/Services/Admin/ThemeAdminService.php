<?php

namespace App\Services\Admin;

use App\Exceptions\ThemeException;
use App\Models\Theme;
use App\Models\Utilisateur;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class ThemeAdminService
{
    private const RELATIONS_A_COMPTER = [
        'questions',
        'progressionsNiveaux',
    ];

    private const PREMIER_NIVEAU = 1;

    public function recupererThemesAvecStatistiques(): Collection
    {
        return Theme::query()
            ->withCount(self::RELATIONS_A_COMPTER)
            ->orderBy('numero_niveau')
            ->get();
    }

    public function creerNouveauTheme(
        array $donnees
    ): Theme
    {
        return DB::transaction(function () use ($donnees): Theme {
            $theme = Theme::create($donnees);

            $this->initialiserProgressionPourTousLesUtilisateurs(
                $theme
            );

            return $theme->loadCount(self::RELATIONS_A_COMPTER);
        });
    }

    public function modifierThemeExistant(
        Theme $theme,
        array $donnees
    ): Theme
    {
        return DB::transaction(function () use (
            $theme,
            $donnees
        ): Theme {
            $theme->update($donnees);

            $this->deverrouillerPremierNiveauSiNecessaire(
                $theme
            );

            return $theme->refresh()
                ->loadCount(self::RELATIONS_A_COMPTER);
        });
    }

    public function supprimerThemeInutilise(
        Theme $theme
    ): void
    {
        DB::transaction(function () use ($theme): void {
            $themeVerrouille = Theme::query()
                ->whereKey($theme->id)
                ->lockForUpdate()
                ->firstOrFail();

            $this->verifierPossibiliteSuppressionTheme(
                $themeVerrouille
            );

            $themeVerrouille->delete();
        }, 5);
    }

    private function initialiserProgressionPourTousLesUtilisateurs(
        Theme $theme
    ): void
    {
        $estPremierNiveau =
            (int)$theme->numero_niveau === self::PREMIER_NIVEAU;

        Utilisateur::query()->eachById(
            function (Utilisateur $utilisateur) use (
                $theme,
                $estPremierNiveau
            ): void {
                $utilisateur->progressionsNiveaux()->create([
                    'theme_id' => $theme->id,
                    'meilleur_score' => 0,
                    'est_deverrouille' => $estPremierNiveau,
                ]);
            }
        );
    }

    private function deverrouillerPremierNiveauSiNecessaire(
        Theme $theme
    ): void
    {
        if ((int)$theme->numero_niveau !== self::PREMIER_NIVEAU) {
            return;
        }

        $theme->progressionsNiveaux()->update([
            'est_deverrouille' => true,
        ]);
    }

    private function verifierPossibiliteSuppressionTheme(
        Theme $theme
    ): void
    {
        if ($theme->questions()->withTrashed()->exists()) {
            throw new ThemeException(
                'Impossible de supprimer un thème contenant des questions.'
            );
        }

        if ($theme->progressionsNiveaux()->exists()) {
            throw new ThemeException(
                'Impossible de supprimer un thème associé à des progressions.'
            );
        }
    }
}
