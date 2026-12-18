<?php

namespace App\Services\Joker;

use App\Models\QuestionPosee;

class JokerBackService
{
    public function activerSecondeTentative(
        QuestionPosee $questionPosee
    ): array
    {
        $questionPosee->update([
            'joker_utilise' => true,
        ]);

        return [
            'message' => 'Le joker back est activé pour cette question.',
            'protection_active' => true,
        ];
    }
}
