<?php

namespace App\Services\Question;

use Illuminate\Support\Collection;

class PropositionService
{
    public function preparerEtMelangerPropositions(
        array $contenuQuestion
    ): Collection
    {
        return collect([
            $contenuQuestion['reponse_correcte'],
            $contenuQuestion['reponse_fausse_1'],
            $contenuQuestion['reponse_fausse_2'],
            $contenuQuestion['reponse_fausse_3'],
        ])
            ->filter(fn($reponse) => $reponse !== null)
            ->shuffle()
            ->values();
    }
}
