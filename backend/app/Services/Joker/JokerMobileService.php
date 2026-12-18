<?php

namespace App\Services\Joker;

use App\Models\QuestionPosee;

class JokerMobileService
{
    public function revelerPremiereLettreBonneReponse(
        QuestionPosee $questionPosee
    ): array
    {
        $premiereLettre = $this->extrairePremiereLettreBonneReponse(
            $questionPosee
        );

        $questionPosee->update([
            'joker_utilise' => true,
        ]);

        return [
            'message' => 'Le joker mobile a été utilisé.',
            'premiere_lettre' => $premiereLettre,
        ];
    }

    public function extrairePremiereLettreBonneReponse(
        QuestionPosee $questionPosee
    ): string
    {
        $bonneReponse = trim(
            $questionPosee->contenu_fige['reponse_correcte']
        );

        return mb_strtoupper(
            mb_substr($bonneReponse, 0, 1)
        );
    }
}
