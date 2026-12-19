<?php

namespace App\Http\Controllers;

use App\Http\Requests\Question\ReponseQuestionRequest;
use App\Models\Partie;
use App\Regles\ReglesJeu;
use App\Services\Question\FinNiveauService;
use App\Services\Question\QuestionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QuestionController extends Controller
{
    public function __construct(
        private readonly QuestionService  $questionService,
        private readonly FinNiveauService $finNiveauService
    ) {
    }

    public function recupererQuestionSuivante(
        Request $request,
        Partie $partie
    ): JsonResponse
    {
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

        $questionSuivante = $this->questionService
            ->recupererQuestionSuivanteDeLaPartie($partie);

        return response()->json($questionSuivante);
    }

    public function soumettreReponseDuJoueur(
        ReponseQuestionRequest $request,
        Partie                 $partie
    ): JsonResponse
    {
        return DB::transaction(function () use ($request, $partie): JsonResponse {

            $partieVerrouillee = Partie::query()
                ->whereKey($partie->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($partieVerrouillee->utilisateur_id !== $request->user()->id) {
                return response()->json([
                    'message' =>
                        'Vous ne pouvez pas accéder à cette partie.',
                ], 403);
            }

            if ($partieVerrouillee->statut !== 'en_cours') {
                return response()->json([
                    'message' => 'Cette partie n’est plus en cours.',
                ], 422);
            }

            $donnees = $request->validated();

            $questionPosee = $partieVerrouillee
                ->questionsPosees()
                ->whereKey($donnees['question_posee_id'])
                ->lockForUpdate()
                ->first();

            if (!$questionPosee) {
                return response()->json([
                    'message' =>
                        'Cette question n’appartient pas à la partie.',
                ], 404);
            }

            if ($questionPosee->est_correcte !== null) {
                return response()->json([
                    'message' =>
                        'Cette question a déjà été répondue.',
                ], 422);
            }

            $reponseDonnee = trim($donnees['reponse']);
            $bonneReponse = $questionPosee->contenu_fige['reponse_correcte'];

            $estCorrecte = $reponseDonnee === trim($bonneReponse);

            $premiereErreurProtegee = !$estCorrecte
                && $partieVerrouillee->role === 'back'
                && $questionPosee->joker_utilise
                && !$questionPosee->rattrapage_utilise;

            if ($premiereErreurProtegee) {
                $questionPosee->update([
                    'reponse_donnee' => $reponseDonnee,
                    'rattrapage_utilise' => true,
                ]);

                return response()->json([
                    'message' =>
                        'Mauvaise réponse, mais le joker back vous accorde une seconde tentative ',
                    'est_correcte' => false,
                    'rattrapage_autorise' => true,
                    'question_posee_id' => $questionPosee->id,
                    'points_gagnes' => 0,
                    'erreurs_niveau' => $partieVerrouillee->erreurs_niveau,
                    'score_total' => $partieVerrouillee->score_total,
                    'statut_partie' => $partieVerrouillee->statut,
                ]);
            }

            $questionPosee->update([
                'reponse_donnee' => $reponseDonnee,
                'est_correcte' => $estCorrecte,
            ]);

            if ($estCorrecte) {
                $partieVerrouillee->bonnes_reponses_niveau++;
                $partieVerrouillee->questions_correctes_total++;
                $partieVerrouillee->score_total += ReglesJeu::POINTS_PAR_BONNE_REPONSE;

            } else {
                $partieVerrouillee->erreurs_niveau++;
            }

            $partieVerrouillee->save();

            $resultatNiveau = $this->finNiveauService
                ->traiterFinNiveauSiNecessaire(
                    $partieVerrouillee
                );

            $message = $resultatNiveau['mention'] ?? (
            $estCorrecte
                ? 'Bonne réponse.'
                : 'Mauvaise réponse.'
            );

            $viesRestantes = ReglesJeu::calculerNombreViesRestantes(
                (int)$partieVerrouillee->niveau_actuel,
                (int)$partieVerrouillee->erreurs_niveau
            );

            return response()->json([
                'message' => $message,
                'est_correcte' => $estCorrecte,
                'reponse_correcte' => $bonneReponse,

                'points_gagnes' => $estCorrecte
                    ? ReglesJeu::POINTS_PAR_BONNE_REPONSE
                    : 0,

                'bonnes_reponses_niveau' =>
                    $partieVerrouillee->bonnes_reponses_niveau,

                'erreurs_niveau' => $partieVerrouillee->erreurs_niveau,
                'vies_restantes' => $viesRestantes,
                'score_total' => $partieVerrouillee->score_total,
                'statut_partie' => $partieVerrouillee->statut,
                'est_rejeu' => (bool)$partieVerrouillee->est_rejeu,

                ...$resultatNiveau,
            ]);
        }, 5);
    }
}
