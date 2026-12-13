<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Partie;
use App\Models\Question;
use App\Models\Utilisateur;
use Illuminate\Http\JsonResponse;

class TableauDeBordController extends Controller
{
    public function afficher(): JsonResponse
    {
        $partiesClassiques = Partie::query()
            ->where('est_rejeu', false);

        return response()->json([
            'message' => 'Accès administrateur autorisé.',

            'statistiques' => [
                'joueurs' => Utilisateur::where(
                    'est_admin',
                    false
                )->count(),

                'administrateurs' => Utilisateur::where(
                    'est_admin',
                    true
                )->count(),

                'questions' => Question::count(),

                'parties' => (clone $partiesClassiques)
                    ->count(),

                'parties_en_cours' => (clone $partiesClassiques)
                    ->whereIn('statut', [
                        'en_cours',
                        'niveau_reussi',
                    ])
                    ->count(),

                'victoires' => (clone $partiesClassiques)
                    ->where('statut', 'gagnee')
                    ->count(),

                'defaites' => (clone $partiesClassiques)
                    ->where('statut', 'perdue')
                    ->count(),

                'rejeux' => Partie::where(
                    'est_rejeu',
                    true
                )->count(),
            ],
        ]);
    }
}
