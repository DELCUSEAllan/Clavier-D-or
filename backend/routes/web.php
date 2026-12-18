<?php

use App\Http\Controllers\AuthentificationController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::prefix('api/web')->group(function () {
    Route::post('/connexion', [
        AuthentificationController::class,
        'connecterUtilisateurWeb',
    ])->middleware('throttle:5,1');

    Route::post('/deconnexion', [
        AuthentificationController::class,
        'deconnecterUtilisateurWeb',
    ])->middleware('auth');
});

Route::get(
    '/mot-de-passe/reinitialiser/{token}',
    function (string $token) {
        return view('auth.reinitialiser', [
            'token' => $token,
        ]);
    }
)->name('password.reset');

Route::post('/mot-de-passe/reinitialiser', [
    AuthentificationController::class,
    'reinitialiserMotDePasseUtilisateur',
])
    ->middleware('throttle:5,1')
    ->name('password.update');

Route::get('/mot-de-passe/modifie', function () {
    return 'Mot de passe modifié. Tu peux te reconnecter dans l’application.';
})->name('password.done');
