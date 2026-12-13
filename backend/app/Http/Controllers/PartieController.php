<?php

namespace App\Http\Controllers;

use App\Models\Partie;
use App\Models\Theme;
use App\Models\Utilisateur;
use App\Services\SelectionQuestionsService;
use App\Models\QuestionPosee;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class PartieController extends Controller
{
    public function __construct(
        private readonly SelectionQuestionsService $selectionQuestionsService
    ) {
    }

    public function demarrer(Request $request): JsonResponse
    {
        $donnees = $request->validate([
            'role' => [
                'required',
                'string',
                'in:front,back,mobile',
            ],
            'numero_niveau' => [
                'sometimes',
                'required_if:est_rejeu,true,1',
                'integer',
                'between:1,6',
            ],
            'est_rejeu' => [
                'sometimes',
                'boolean',
            ],
            'partie_a_abandonner' => [
                'nullable',
                'integer',
                'min:1',
            ],
            'niveau_a_abandonner' => [
                'required_with:partie_a_abandonner',
                'integer',
                'between:1,6',
            ],
        ]);

        $estRejeu = $request->boolean('est_rejeu');

        if ($estRejeu && !isset($donnees['numero_niveau'])) {
            return response()->json([
                'message' => 'Le niveau à rejouer est obligatoire.',
            ], 422);
        }

        return DB::transaction(function () use (
            $request,
            $donnees,
            $estRejeu
        ): JsonResponse {

            $utilisateur = Utilisateur::query()
                ->whereKey($request->user()->id)
                ->lockForUpdate()
                ->firstOrFail();

            $partieActive = $utilisateur
                ->parties()
                ->whereIn('statut', ['en_cours', 'niveau_reussi'])
                ->lockForUpdate()
                ->first();

            // Une nouvelle partie classique ne doit pas remplacer
            // une partie déjà active.
            if ($partieActive && !$estRejeu) {
                return response()->json([
                    'message' => 'Une partie est déjà en cours.',
                    'partie' => $partieActive,
                    'action_attendue' =>
                        $partieActive->statut === 'niveau_reussi'
                            ? 'continuer'
                            : 'reprendre',
                ], 409);
            }

            // Vérification de la confirmation du joueur.
            if ($estRejeu && $partieActive) {
                $partieConfirmee =
                    (int)($donnees['partie_a_abandonner'] ?? 0);

                $niveauConfirme =
                    (int)($donnees['niveau_a_abandonner'] ?? 0);

                if (
                    $partieConfirmee !== (int)$partieActive->id ||
                    $niveauConfirme !== (int)$partieActive->niveau_actuel
                ) {
                    return response()->json([
                        'message' =>
                            'Une partie est en cours. Confirme son abandon pour rejouer ce niveau.',
                        'confirmation_requise' => true,
                        'partie_id' => $partieActive->id,
                        'niveau_actuel' => $partieActive->niveau_actuel,
                        'statut_partie' => $partieActive->statut,
                    ], 409);
                }
            }

            if (isset($donnees['numero_niveau'])) {
                $numeroNiveau = (int)$donnees['numero_niveau'];
            } else {
                $numeroNiveau = $this->determinerNiveauDepart(
                    $utilisateur
                );

                if ($numeroNiveau === null) {
                    return response()->json([
                        'message' =>
                            'Tous les niveaux disponibles ont été réussis. Consulte ta progression pour améliorer tes scores.',
                    ], 422);
                }
            }

            $theme = Theme::where(
                'numero_niveau',
                $numeroNiveau
            )->first();

            if (!$theme) {
                return response()->json([
                    'message' => 'Le thème demandé est introuvable.',
                ], 422);
            }

            $progression = $utilisateur
                ->progressionsNiveaux()
                ->where('theme_id', $theme->id)
                ->lockForUpdate()
                ->first();

            if (!$progression || !$progression->est_deverrouille) {
                return response()->json([
                    'message' => 'Ce niveau est encore verrouillé.',
                ], 403);
            }

            $estBoss = $numeroNiveau === 6;
            $scoreMaximal = $estBoss ? 20000 : 7000;

            if ($progression->meilleur_score >= $scoreMaximal) {
                return response()->json([
                    'message' =>
                        'Tu as déjà obtenu le score maximal à ce niveau.',
                ], 403);
            }

            $questions = $this
                ->selectionQuestionsService
                ->selectionner($theme, $estBoss);

            $nombreQuestionsAttendu = $this
                ->selectionQuestionsService
                ->nombreAttendu($estBoss);

            if ($questions->count() !== $nombreQuestionsAttendu) {
                return response()->json([
                    'message' =>
                        'Il n’y a pas assez de questions pour démarrer le niveau.',
                ], 422);
            }

            // L'abandon intervient uniquement après validation
            // de toutes les conditions de démarrage.
            if ($estRejeu && $partieActive) {
                $partieActive->update([
                    'statut' => 'abandonnee',
                    'date_fin' => now(),
                ]);
            }

            $partie = $utilisateur
                ->parties()
                ->create([
                    'role' => $donnees['role'],
                    'est_rejeu' => $estRejeu,
                    'niveau_actuel' => $numeroNiveau,
                    'erreurs_niveau' => 0,
                    'bonnes_reponses_niveau' => 0,
                    'jokers_restants' => $estBoss ? 3 : 1,
                    'score_total' => 0,
                    'questions_correctes_total' => 0,
                    'statut' => 'en_cours',
                ]);

            $questionsPosees = $partie
                ->questionsPosees()
                ->createMany(
                    $questions
                        ->values()
                        ->map(
                            fn($question, int $index): array => [
                                'question_id' => $question->id,
                                'ordre' => $index + 1,
                                'contenu_fige' =>
                                    QuestionPosee::figer($question),
                            ]
                        )
                        ->all()
                );

            if ($questionsPosees->count() !== $nombreQuestionsAttendu) {
                throw new RuntimeException(
                    'La création des questions de la partie a échoué.'
                );
            }

            return response()->json([
                'message' => $estRejeu
                    ? 'Rejeu démarré.'
                    : 'Partie démarrée.',
                'partie' => $partie,
                'theme' => $theme->nom,
                'nombre_questions' => $questionsPosees->count(),
                'est_boss' => $estBoss,
            ], 201);

        }, 5);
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

            if ($numeroNiveauSuivant > 6) {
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

            $estBoss = $numeroNiveauSuivant === 6;

            $questions = $this
                ->selectionQuestionsService
                ->selectionner($theme, $estBoss);

            $nombreQuestionsAttendu = $this
                ->selectionQuestionsService
                ->nombreAttendu($estBoss);

            if ($questions->count() !== $nombreQuestionsAttendu) {
                return response()->json([
                    'message' => 'Il n’y a pas assez de questions pour ce niveau.',
                ], 422);
            }

            $dernierOrdre = $partieVerrouillee
                ->questionsPosees()
                ->max('ordre') ?? 0;

            $questionsPosees = $partieVerrouillee
                ->questionsPosees()
                ->createMany(
                    $questions
                        ->values()
                        ->map(
                            fn($question, int $index): array => [
                                'question_id' => $question->id,
                                'ordre' => $dernierOrdre + $index + 1,
                                'contenu_fige' => QuestionPosee::figer($question),
                            ]
                        )
                        ->all()
                );

            if ($questionsPosees->count() !== $nombreQuestionsAttendu) {
                throw new RuntimeException(
                    'La création des questions du niveau a échoué.'
                );
            }

            $partieVerrouillee->update([
                'niveau_actuel' => $numeroNiveauSuivant,
                'erreurs_niveau' => 0,
                'bonnes_reponses_niveau' => 0,
                'jokers_restants' => $estBoss ? 3 : 1,
                'statut' => 'en_cours',
                'date_fin' => null,
            ]);

            return response()->json([
                'message' => 'Niveau suivant démarré.',
                'partie' => $partieVerrouillee,
                'theme' => $theme->nom,
                'nombre_questions' => $questionsPosees->count(),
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

    private function determinerNiveauDepart(
        Utilisateur $utilisateur
    ): ?int {
        $niveau = Theme::query()
            ->whereIn(
                'id',
                $utilisateur->progressionsNiveaux()
                    ->select('theme_id')
                    ->where('est_deverrouille', true)
                    ->whereNull('reussi_le')
            )
            ->orderByDesc('numero_niveau')
            ->value('numero_niveau');

        return $niveau !== null ? (int)$niveau : null;
    }
}
