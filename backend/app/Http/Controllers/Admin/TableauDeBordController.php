<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\Admin\TableauDeBordService;
use Illuminate\Http\JsonResponse;

class TableauDeBordController extends Controller
{
    public function __construct(
        private readonly TableauDeBordService $tableauDeBordService
    )
    {
    }

    public function afficherTableauDeBordAdministrateur(): JsonResponse
    {
        $statistiques = $this->tableauDeBordService
            ->recupererStatistiquesTableauDeBord();

        return response()->json([
            'message' => 'Accès administrateur autorisé.',
            'statistiques' => $statistiques,
        ]);
    }
}
