import type { RequeteAuthentifiee } from '@/services/apiService';

export type Niveau = {
    theme_id: number;
    nom: string;
    numero_niveau: number;
    meilleur_score: number;
    est_deverrouille: boolean;
    est_reussi: boolean;
    reussi_le: string | null;
};

export type Progression = {
    score_global: number;
    score_maximal: number;
    trophee_platine: boolean;
    progression: Niveau[];
};

export async function recupererProgression(
    requete: RequeteAuthentifiee,
): Promise<Progression> {
    const reponse = await requete('/progression');

    if (!reponse.ok) {
        throw new Error('Impossible de récupérer ta progression.');
    }

    return reponse.json();
}