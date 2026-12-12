<?php

namespace App\Http\Controllers;

use App\Models\Partie;
use App\Models\Question;
use App\Models\QuestionPosee;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class JokerController extends Controller
{
    public function utiliserJoker(Request $request, Partie $partie): JsonResponse
    {
        $donnees = $request->validate([
            'question_posee_id' => ['required', 'integer', 'min:1'],
        ]);

        return DB::transaction(function () use ($request, $partie, $donnees): JsonResponse {
            $partie = Partie::query()
                ->whereKey($partie->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($partie->utilisateur_id !== $request->user()->id) {
                return response()->json([
                    'message' => 'Vous ne pouvez pas accéder à cette partie.',
                ], 403);
            }

            if ($partie->statut !== 'en_cours') {
                return response()->json([
                    'message' => 'Cette partie n’est plus en cours.',
                ], 422);
            }

            if ($partie->jokers_restants <= 0) {
                return response()->json([
                    'message' => 'Vous n’avez plus de joker disponible.',
                ], 422);
            }

            $questionPosee = $partie->questionsPosees()
                ->whereNull('est_correcte')
                ->orderBy('ordre')
                ->lockForUpdate()
                ->first();

            if (!$questionPosee) {
                return response()->json([
                    'message' => 'Il n’y a plus de question en attente.',
                ], 422);
            }

            if ($questionPosee->id !== (int)$donnees['question_posee_id']) {
                return response()->json([
                    'message' => 'Cette question n’est plus la question actuelle.',
                ], 409);
            }

            if ($questionPosee->joker_utilise) {
                return response()->json([
                    'message' => 'Un joker a déjà été utilisé sur cette question.',
                ], 422);
            }

            return match ($partie->role) {
                'front' => $this->utiliserJokerFront($partie, $questionPosee),
                'back' => $this->utiliserJokerBack($partie, $questionPosee),
                'mobile' => $this->utiliserJokerMobile($partie, $questionPosee),
                default => response()->json([
                    'message' => 'Ce joker n’est pas disponible.',
                ], 422),
            };
        }, 5);
    }

    private function utiliserJokerBack(
        Partie        $partie,
        QuestionPosee $questionPosee
    ): JsonResponse
    {
        $questionPosee->update([
            'joker_utilise' => true,
        ]);

        $partie->decrement('jokers_restants');

        return response()->json([
            'message' => 'Le joker back est activé pour cette question.',
            'protection_active' => true,
            'jokers_restants' => (int)$partie->jokers_restants,
        ]);
    }

    private function utiliserJokerMobile(
        Partie        $partie,
        QuestionPosee $questionPosee
    ): JsonResponse
    {
        $bonneReponse = trim(
            $questionPosee->contenu_fige['reponse_correcte']
        );

        $premiereLettre = mb_strtoupper(
            mb_substr($bonneReponse, 0, 1)
        );

        $questionPosee->update([
            'joker_utilise' => true,
        ]);

        $partie->decrement('jokers_restants');

        return response()->json([
            'message' => 'Le joker mobile a été utilisé.',
            'premiere_lettre' => $premiereLettre,
            'jokers_restants' => (int)$partie->jokers_restants,
        ]);
    }

    private function utiliserJokerFront(
        Partie        $partie,
        QuestionPosee $questionPosee
    ): JsonResponse
    {
        $questionActuelle = $questionPosee->contenu_fige;

        $identifiantsDejaUtilises = $partie->questionsPosees()
            ->pluck('question_id');

        $nouvelleQuestion = Question::query()
            ->where('theme_id', $questionActuelle['theme_id'])
            ->where('difficulte', $questionActuelle['difficulte'])
            ->whereNotIn('id', $identifiantsDejaUtilises)
            ->inRandomOrder()
            ->first();

        if (!$nouvelleQuestion) {
            return response()->json([
                'message' => 'Aucune autre question de cette difficulté n’est disponible.',
            ], 422);
        }

        $ordreActuel = $questionPosee->ordre;

        $ordreHistorique = (int)$partie->questionsPosees()
                ->max('ordre') + 1;

        $questionPosee->update([
            'ordre' => $ordreHistorique,
            'est_correcte' => false,
            'joker_utilise' => true,
            'est_remplacee_par_joker' => true,
        ]);

        $nouvelleQuestionPosee = $partie->questionsPosees()->create([
            'question_id' => $nouvelleQuestion->id,
            'ordre' => $ordreActuel,
            'contenu_fige' => QuestionPosee::figer($nouvelleQuestion),
        ]);

        $partie->decrement('jokers_restants');

        $question = $nouvelleQuestionPosee->contenu_fige;

        $propositions = collect([
            $question['reponse_correcte'],
            $question['reponse_fausse_1'],
            $question['reponse_fausse_2'],
            $question['reponse_fausse_3'],
        ])
            ->filter(fn($reponse) => $reponse !== null)
            ->shuffle()
            ->values();

        return response()->json([
            'message' => 'La question a été remplacée.',
            'question' => [
                'question_posee_id' => $nouvelleQuestionPosee->id,
                'ordre' => $nouvelleQuestionPosee->ordre,
                'intitule' => $question['intitule'],
                'type_question' => $question['type_question'],
                'difficulte' => $question['difficulte'],
                'propositions' => $propositions,
            ],
            'jokers_restants' => (int)$partie->jokers_restants,
        ]);
    }
}
