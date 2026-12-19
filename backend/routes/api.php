<?php

use App\Http\Controllers\Admin\QuestionController as AdminQuestionController;
use App\Http\Controllers\Admin\TableauDeBordController;
use App\Http\Controllers\Admin\ThemeController;
use App\Http\Controllers\Admin\UtilisateurController;
use App\Http\Controllers\AuthentificationController;
use App\Http\Controllers\BilanPdfController;
use App\Http\Controllers\HistoriqueController;
use App\Http\Controllers\JokerController;
use App\Http\Controllers\PartieController;
use App\Http\Controllers\ProgressionController;
use App\Http\Controllers\QuestionController;
use Illuminate\Support\Facades\Route;


Route::post('/inscription', [
    AuthentificationController::class,
    'inscrireNouvelUtilisateur',
])->middleware('throttle:3,1');

Route::post('/connexion', [
    AuthentificationController::class,
    'connecterUtilisateurMobile',
])->middleware('throttle:5,1');

Route::post('/mot-de-passe/oublie', [
    AuthentificationController::class,
    'demanderReinitialisationMotDePasse',
])->middleware('throttle:5,1');

Route::post('/jetons/rafraichir', [
    AuthentificationController::class,
    'renouvelerJetonsAuthentification',
])->middleware([
    'auth:sanctum',
    'abilities:refresh',
]);

Route::post('/deconnexion', [
    AuthentificationController::class,
    'deconnecterUtilisateurMobile',
])->middleware([
    'auth:sanctum',
    'abilities:access',
]);

Route::post('/parties/demarrer', [
    PartieController::class,
    'demarrerNouvellePartie',
])->middleware([
    'auth:sanctum',
    'abilities:access',
]);

Route::get('/parties/{partie}/question-suivante', [
    QuestionController::class,
    'recupererQuestionSuivante',
])->middleware([
    'auth:sanctum',
    'abilities:access',
]);

Route::get('/progression', [
    ProgressionController::class,
    'afficherProgressionUtilisateur',
])->middleware([
    'auth:sanctum',
    'abilities:access',
]);

Route::post('/parties/{partie}/repondre', [
    QuestionController::class,
    'soumettreReponseDuJoueur',
])->middleware([
    'auth:sanctum',
    'abilities:access',
]);

Route::post('/parties/{partie}/continuer', [
    PartieController::class,
    'continuerVersNiveauSuivant',
])->middleware([
    'auth:sanctum',
    'abilities:access',
]);

Route::patch('/parties/{partie}/abandonner', [
    PartieController::class,
    'abandonnerPartie',
])->middleware([
    'auth:sanctum',
    'abilities:access',
]);
Route::post('/parties/{partie}/joker', [
    JokerController::class,
    'utiliserJokerPourQuestionActuelle',
])->middleware([
    'auth:sanctum',
    'abilities:access',
]);

Route::get('/parties/actuelle', [
    PartieController::class,
    'recupererPartieActuelle',
])->middleware([
    'auth:sanctum',
    'abilities:access',
]);

Route::get('/historique', [
    HistoriqueController::class,
    'afficherHistoriqueUtilisateur',
])->middleware([
    'auth:sanctum',
    'abilities:access',
]);

Route::get('/bilan/pdf', [
    BilanPdfController::class,
    'telechargerBilanUtilisateurPdf',
])->middleware([
    'auth:sanctum',
    'abilities:access',
]);

Route::get('/utilisateur', [
    AuthentificationController::class,
    'recupererUtilisateurConnecte',
])->middleware([
    'auth:sanctum',
    'abilities:access',
]);

Route::middleware([
    'auth:sanctum',
    'abilities:access',
    'admin',
])->prefix('admin')->group(function () {
    Route::get('/tableau-de-bord', [
        TableauDeBordController::class,
        'afficherTableauDeBordAdministrateur',
    ]);

    Route::get('/utilisateurs', [
        UtilisateurController::class,
        'recupererListeUtilisateurs',
    ]);

    Route::patch('/utilisateurs/{utilisateur}', [
        UtilisateurController::class,
        'modifierUtilisateur',
    ]);

    Route::delete('/utilisateurs/{utilisateur}', [
        UtilisateurController::class,
        'supprimerUtilisateur',
    ]);

    Route::get('/questions', [
        AdminQuestionController::class,
        'recupererListeQuestions',
    ]);

    Route::post('/questions', [
        AdminQuestionController::class,
        'creerQuestion',
    ]);

    Route::put('/questions/{question}', [
        AdminQuestionController::class,
        'modifierQuestion',
    ]);

    Route::delete('/questions/{question}', [
        AdminQuestionController::class,
        'supprimerQuestion',
    ]);

    Route::get('/themes', [
        ThemeController::class,
        'recupererListeThemes',
    ]);

    Route::post('/themes', [
        ThemeController::class,
        'creerTheme',
    ]);

    Route::patch('/themes/{theme}', [
        ThemeController::class,
        'modifierTheme',
    ]);

    Route::delete('/themes/{theme}', [
        ThemeController::class,
        'supprimerTheme',
    ]);
});
