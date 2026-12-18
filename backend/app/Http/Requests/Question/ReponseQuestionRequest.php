<?php

namespace App\Http\Requests\Question;

use Illuminate\Foundation\Http\FormRequest;

class ReponseQuestionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->route('partie')->utilisateur_id
            === $this->user()->id;
    }

    public function rules(): array
    {
        return [
            'question_posee_id' => [
                'required',
                'integer',
            ],
            'reponse' => [
                'required',
                'string',
                'max:500',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'question_posee_id.required' =>
                'L’identifiant de la question est obligatoire.',

            'question_posee_id.integer' =>
                'L’identifiant de la question doit être un entier.',

            'reponse.required' =>
                'Une réponse est obligatoire.',

            'reponse.string' =>
                'La réponse doit être une chaîne de caractères.',

            'reponse.max' =>
                'La réponse ne peut pas dépasser 500 caractères.',
        ];
    }
}
