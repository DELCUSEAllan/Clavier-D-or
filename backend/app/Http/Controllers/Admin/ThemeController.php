<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\EnregistrerThemeRequest;
use App\Models\Theme;
use App\Services\Admin\ThemeAdminService;
use Illuminate\Http\JsonResponse;

class ThemeController extends Controller
{
    public function __construct(
        private readonly ThemeAdminService $themeAdminService
    ) {
    }

    public function recupererListeThemes(): JsonResponse
    {
        $themes = $this->themeAdminService
            ->recupererThemesAvecStatistiques();

        return response()->json([
            'themes' => $themes,
        ]);
    }

    public function creerTheme(
        EnregistrerThemeRequest $request
    ): JsonResponse
    {
        $theme = $this->themeAdminService
            ->creerNouveauTheme($request->validated());

        return response()->json([
            'message' => 'Thème créé.',
            'theme' => $theme,
        ], 201);
    }

    public function modifierTheme(
        EnregistrerThemeRequest $request,
        Theme $theme
    ): JsonResponse
    {
        $themeModifie = $this->themeAdminService
            ->modifierThemeExistant(
                $theme,
                $request->validated()
            );

        return response()->json([
            'message' => 'Thème modifié.',
            'theme' => $themeModifie,
        ]);
    }

    public function supprimerTheme(
        Theme $theme
    ): JsonResponse
    {
        $this->themeAdminService
            ->supprimerThemeInutilise($theme);

        return response()->json([
            'message' => 'Thème supprimé.',
            'questions_supprimees' => 0,
            'progressions_supprimees' => 0,
        ]);
    }
}
