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
    jeton: string,
): Promise<Progression> {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL;

    if (!apiUrl) {
        throw new Error('L’adresse de l’API n’est pas configurée.');
    }

    const reponse = await fetch(
        `${apiUrl.replace(/\/+$/, '')}/progression`,
        {
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${jeton}`,
            },
        },
    ).catch(() => {
        throw new Error('Impossible de joindre le serveur.');
    });

    if (reponse.status === 401) {
        throw new Error('Ta session a expiré. Reconnecte-toi.');
    }

    if (!reponse.ok) {
        throw new Error('Impossible de récupérer ta progression.');
    }

    return reponse.json();
}