<?php

namespace App\Http\Requests\Authentification;

use Illuminate\Foundation\Http\FormRequest;

class InscriptionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'pseudo' => [
                'required',
                'string',
                'max:30',
                'unique:utilisateurs,pseudo',
            ],
            'email' => [
                'required',
                'email',
                'max:255',
                'unique:utilisateurs,email',
            ],
            'mot_de_passe' => [
                'required',
                'string',
                'min:8',
                'confirmed',
            ],
        ];
    }
}
