<?php

namespace App\Http\Requests\Partie;

use App\Regles\ReglesJeu;
use Illuminate\Foundation\Http\FormRequest;

class DemarrerPartieRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'role' => [
                'required',
                'string',
                'in:front,back,mobile',
            ],

            'numero_niveau' => [
                'required_if:est_rejeu,true,1',
                'integer',
                'between:1,' . ReglesJeu::NOMBRE_NIVEAUX,
            ],

            'est_rejeu' => [
                'sometimes',
                'boolean',
            ],

            'partie_a_abandonner' => [
                'nullable',
                'integer',
                'min:1',
            ],

            'niveau_a_abandonner' => [
                'required_with:partie_a_abandonner',
                'integer',
                'between:1,' . ReglesJeu::NOMBRE_NIVEAUX,
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'role.required' =>
                'Le choix du rôle est obligatoire.',

            'role.in' =>
                'Le rôle sélectionné est invalide.',

            'numero_niveau.required_if' =>
                'Le niveau à rejouer est obligatoire.',

            'numero_niveau.between' =>
                'Le niveau sélectionné est invalide.',

            'est_rejeu.boolean' =>
                'Le mode de jeu est invalide.',

            'niveau_a_abandonner.required_with' =>
                'Le niveau à abandonner est obligatoire.',
        ];
    }
}
