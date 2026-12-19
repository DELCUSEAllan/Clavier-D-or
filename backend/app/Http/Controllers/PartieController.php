<?php

namespace App\Http\Controllers;

use App\Http\Requests\Partie\DemarrerPartieRequest;
use App\Models\Partie;
use App\Models\Theme;
use App\Regles\ReglesJeu;
use App\Services\Partie\DemarragePartieService;
use App\Services\Partie\PreparationNiveauService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Exceptions\PartieException;

class PartieController extends Controller
{
    public function __construct(
        private readonly PreparationNiveauService $preparationNiveauService,
        private readonly DemarragePartieService   $demarragePartieService
    ) {
    }

    public function demarrer(
        DemarrerPartieRequest $request
    ): JsonResponse
    {
        try {
            $resultat = $this->demarragePartieService
                ->demarrerNouvellePartie(
                    $request->user()->id,
                    $request->validated()
                );

            return response()->json($resultat, 201);

        } catch (PartieException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
                ...$exception->recupererInformationsSupplementaires(),
            ], $exception->recupererStatutHttp());
        }
    }

    public function continuer(Request $request, Partie $partie): JsonResponse
    {
        return DB::transaction(function () use ($request, $partie): JsonResponse {
            $partieVerrouillee = Partie::query()
                ->whereKey($partie->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($partieVerrouillee->utilisateur_id !== $request->user()->id) {
                return response()->json([
                    'message' => 'Vous ne pouvez pas accéder à cette partie.',
                ], 403);
            }

            if ($partieVerrouillee->est_rejeu) {
                return response()->json([
                    'message' =>
                        'Un rejeu ne permet pas de passer au niveau suivant.',
                ], 422);
            }

            if ($partieVerrouillee->statut !== 'niveau_reussi'
            ) {
                return response()->json([
                    'message' => 'Le niveau actuel doit être réussi avant de continuer.',
                ], 422);
            }

            $numeroNiveauSuivant = $partieVerrouillee->niveau_actuel + 1;

            if ($numeroNiveauSuivant > ReglesJeu::NOMBRE_NIVEAUX) {
                return response()->json([
                    'message' => 'Il n’y a plus de niveau suivant.',
                ], 422);
            }

            $theme = Theme::where(
                'numero_niveau',
                $numeroNiveauSuivant
            )->first();

            if (!$theme) {
                return response()->json([
                    'message' => 'Le thème suivant est introuvable.',
                ], 422);
            }

            $progression = $request
                ->user()
                ->progressionsNiveaux()
                ->where('theme_id', $theme->id)
                ->lockForUpdate()
                ->first();

            if (!$progression || !$progression->est_deverrouille
            ) {
                return response()->json([
                    'message' => 'Le niveau suivant est encore verrouillé.',
                ], 403);
            }

            $estBoss = ReglesJeu::estNiveauBoss($numeroNiveauSuivant);

            $questions = $this->preparationNiveauService
                ->selectionnerQuestionsPourLeNiveau($theme);

            if (!$this->preparationNiveauService->possedeSuffisammentDeQuestions(
                $questions,
                $numeroNiveauSuivant
            )) {
                return response()->json([
                    'message' =>
                        'Il n’y a pas assez de questions pour ce niveau.',
                ], 422);
            }

            $nombreQuestions = $this->preparationNiveauService
                ->enregistrerQuestionsDuNiveau(
                    $partieVerrouillee,
                    $questions
                );

            $partieVerrouillee->update([
                'niveau_actuel' => $numeroNiveauSuivant,
                'erreurs_niveau' => 0,
                'bonnes_reponses_niveau' => 0,
                'jokers_restants' => ReglesJeu::determinerNombreJokersDuNiveau(
                    $numeroNiveauSuivant
                ),
                'statut' => 'en_cours',
                'date_fin' => null,
            ]);

            return response()->json([
                'message' => 'Niveau suivant démarré.',
                'partie' => $partieVerrouillee,
                'theme' => $theme->nom,
                'nombre_questions' => $nombreQuestions,
                'est_boss' => $estBoss,
            ]);
        }, 5);
    }

    public function abandonner(Request $request, Partie $partie): JsonResponse
    {
        return DB::transaction(function () use ($request, $partie): JsonResponse {
            $partieVerrouillee = Partie::query()
                ->whereKey($partie->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($partieVerrouillee->utilisateur_id !== $request->user()->id) {
                return response()->json([
                    'message' => 'Vous ne pouvez pas abandonner cette partie.',
                ], 403);
            }

            if (
                !in_array(
                    $partieVerrouillee->statut,
                    ['en_cours', 'niveau_reussi'],
                    true
                )
            ) {
                return response()->json([
                    'message' => 'Cette partie ne peut plus être abandonnée.',
                ], 422);
            }

            $partieVerrouillee->update([
                'statut' => 'abandonnee',
                'date_fin' => now(),
            ]);

            return response()->json([
                'message' => 'Partie abandonnée.',
                'partie' => $partieVerrouillee,
            ]);
        }, 5);
    }

    public function actuelle(Request $request): JsonResponse
    {
        $partie = $request
            ->user()
            ->parties()
            ->whereIn(
                'statut',
                ['en_cours', 'niveau_reussi']
            )
            ->latest('id')
            ->first();

        if (!$partie) {
            return response()->json([
                'message' => 'Aucune partie en cours.',
                'partie' => null,
            ]);
        }

        $theme = Theme::where(
            'numero_niveau',
            $partie->niveau_actuel
        )->first();

        return response()->json([
            'partie' => $partie,
            'theme' => $theme?->nom,
            'action_attendue' =>
                $partie->statut === 'niveau_reussi' ? 'continuer' : 'reprendre',
        ]);
    }
}
