<?php

namespace App\Http\Requests\Joker;

use Illuminate\Foundation\Http\FormRequest;

class UtilisationJokerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'question_posee_id' => [
                'required',
                'integer',
                'min:1',
            ],
        ];
    }
}
