<?php

namespace App\Http\Controllers;

use App\Services\Statistiques\BilanPdfService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

class BilanPdfController extends Controller
{
    public function __construct(
        private readonly BilanPdfService $bilanPdfService
    ) {
    }

    public function telechargerBilanUtilisateurPdf(
        Request $request
    ): Response {
        $utilisateur = $request->user();

        $donneesBilan = $this->bilanPdfService
            ->preparerDonneesBilanUtilisateur($utilisateur);

        $nomFichier = 'bilan-clavier-dor-'
            . Str::slug($utilisateur->pseudo)
            . '.pdf';

        return Pdf::loadView('pdf.bilan', $donneesBilan)
            ->setPaper('a4', 'portrait')
            ->download($nomFichier);
    }
}
