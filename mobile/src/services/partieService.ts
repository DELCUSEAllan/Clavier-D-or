type ResultatDemarrage =
    | { type: 'demarree'; partieId: number }
    | {
    type: 'existante';
    partieId: number;
    action: 'reprendre' | 'continuer';
};

export async function demarrerPartie(
    jeton: string,
    role: RoleJoueur = 'mobile',
    numeroNiveau?: number,
): Promise<ResultatDemarrage> {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL;

    if (!apiUrl) {
        throw new Error('L’adresse de l’API n’est pas configurée.');
    }

    let reponse: Response;

    try {
        reponse = await fetch(`${apiUrl.replace(/\/+$/, '')}/parties/demarrer`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                Authorization: `Bearer ${jeton}`,
            },
            body: JSON.stringify({
                role,
                numero_niveau: numeroNiveau,
            }),
        });
    } catch {
        throw new Error('Impossible de joindre le serveur.');
    }

    const donnees = await reponse.json().catch(() => null);
    const partieId = donnees?.partie?.id;

    if (reponse.status === 201 && typeof partieId === 'number') {
        return { type: 'demarree', partieId };
    }

    const action = donnees?.action_attendue;

    if (
        reponse.status === 409 &&
        typeof partieId === 'number' &&
        (action === 'reprendre' || action === 'continuer')
    ) {
        return { type: 'existante', partieId, action };
    }

    if (reponse.status === 401) {
        throw new Error('Ta session a expiré. Reconnecte-toi pour jouer.');
    }

    if (
        (reponse.status === 403 || reponse.status === 422) &&
        typeof donnees?.message === 'string'
    ) {
        throw new Error(donnees.message);
    }

    throw new Error('Impossible de démarrer la partie.');
}

export type PartieActuelle = {
    partie: {
        id: number;
        niveau_actuel: number;
        jokers_restants: number;
    };
    theme: string | null;
    action_attendue: 'reprendre' | 'continuer';
};

export async function recupererPartieActuelle(
    jeton: string,
): Promise<PartieActuelle | null> {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL;

    if (!apiUrl) {
        throw new Error('L’adresse de l’API n’est pas configurée.');
    }

    const reponse = await fetch(`${apiUrl.replace(/\/+$/, '')}/parties/actuelle`, {
        headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${jeton}`,
        },
    }).catch(() => {
        throw new Error('Impossible de joindre le serveur.');
    });

    if (reponse.status === 401) {
        throw new Error('Ta session a expiré. Reconnecte-toi pour jouer.');
    }

    if (!reponse.ok) {
        throw new Error('Impossible de récupérer ta partie en cours.');
    }

    const donnees: PartieActuelle | { partie: null } = await reponse.json();
    return donnees.partie === null ? null : donnees;
}

export type RoleJoueur = 'front' | 'back' | 'mobile';

export type EtatJoker = {
    utilise: boolean;
    premiere_lettre: string | null;
    protection_active: boolean;
    rattrapage_utilise: boolean;
};

export type ReponseQuestionSuivante =
    | {
    terminee: true;
    message: string;
}
    | {
    theme: string | null;
    terminee: false;
    role: RoleJoueur;
    niveau_actuel: number;
    numero_question: number;
    score_total: number;
    vies_restantes: number;
    jokers_restants: number;
    joker: EtatJoker;
    question: {
        question_posee_id: number;
        ordre: number;
        intitule: string;
        type_question: string;
        propositions: string[];
    };
};

export async function recupererQuestionSuivante(
    jeton: string,
    partieId: number,
): Promise<ReponseQuestionSuivante> {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL;

    if (!apiUrl) {
        throw new Error('L’adresse de l’API n’est pas configurée.');
    }

    const reponse = await fetch(
        `${apiUrl.replace(/\/+$/, '')}/parties/${partieId}/question-suivante`,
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
        throw new Error('Ta session a expiré. Reconnecte-toi pour jouer.');
    }

    if (!reponse.ok) {
        if (reponse.status === 403 || reponse.status === 422) {
            const donnees = await reponse.json().catch(() => null);
            if (typeof donnees?.message === 'string') {
                throw new Error(donnees.message);
            }
        }

        throw new Error('Impossible de charger la question.');
    }

    return reponse.json();
}

export type CorrectionReponse = {
    est_correcte: boolean;
    reponse_correcte: string;
    points_gagnes: number;
    niveau_termine: boolean;
    bonnes_reponses_niveau: number;
    statut_partie: string;
    score_total: number;
    vies_restantes: number;
    rattrapage_autorise?: false;
};

export type RattrapageReponse = {
    message: string;
    est_correcte: false;
    rattrapage_autorise: true;
    question_posee_id: number;
    points_gagnes: number;
    erreurs_niveau: number;
    score_total: number;
    statut_partie: string;
};


export async function repondreQuestion(
    jeton: string,
    partieId: number,
    questionId: number,
    choix: string,
): Promise<CorrectionReponse | RattrapageReponse> {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL;

    if (!apiUrl) {
        throw new Error('L’adresse de l’API n’est pas configurée.');
    }

    const reponse = await fetch(
        `${apiUrl.replace(/\/+$/, '')}/parties/${partieId}/repondre`,
        {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                Authorization: `Bearer ${jeton}`,
            },
            body: JSON.stringify({
                question_posee_id: questionId,
                reponse: choix,
            }),
        },
    ).catch(() => {
        throw new Error('Impossible de joindre le serveur.');
    });

    if (reponse.status === 401) {
        throw new Error('Ta session a expiré. Reconnecte-toi pour jouer.');
    }

    if (!reponse.ok) {
        throw new Error('Impossible de valider la réponse. Reviens à la partie pour vérifier son état.');
    }

    return reponse.json();
}

export async function continuerPartie(
    jeton: string,
    partieId: number,
): Promise<void> {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL;

    if (!apiUrl) {
        throw new Error('L’adresse de l’API n’est pas configurée.');
    }

    const reponse = await fetch(
        `${apiUrl.replace(/\/+$/, '')}/parties/${partieId}/continuer`,
        {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${jeton}`,
            },
        },
    ).catch(() => {
        throw new Error('Impossible de joindre le serveur.');
    });

    if (reponse.status === 401) {
        throw new Error('Ta session a expiré. Reconnecte-toi pour jouer.');
    }

    if (!reponse.ok) {
        const donnees = await reponse.json().catch(() => null);
        throw new Error(
            typeof donnees?.message === 'string'
                ? donnees.message
                : 'Impossible de démarrer le niveau suivant.',
        );
    }
}
export type ResultatJoker = {
    message: string;
    jokers_restants: number;
    premiere_lettre?: string;
    protection_active?: boolean;
    question?: {
        question_posee_id: number;
        ordre: number;
        intitule: string;
        type_question: string;
        propositions: string[];
    };
};

export async function utiliserJoker(
    jeton: string,
    partieId: number,
    questionId: number,
): Promise<ResultatJoker> {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL;

    if (!apiUrl) {
        throw new Error('L’adresse de l’API n’est pas configurée.');
    }

    const reponse = await fetch(
        `${apiUrl.replace(/\/+$/, '')}/parties/${partieId}/joker`,
        {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                Authorization: `Bearer ${jeton}`,
            },
            body: JSON.stringify({
                question_posee_id: questionId,
            }),
        },
    ).catch(() => {
        throw new Error('Impossible de joindre le serveur.');
    });

    const donnees = await reponse.json().catch(() => null);

    if (reponse.status === 401) {
        throw new Error('Ta session a expiré. Reconnecte-toi pour jouer.');
    }

    if (!reponse.ok) {
        throw new Error(
            donnees?.message ?? 'Impossible d’utiliser le joker.',
        );
    }

    if (!donnees || typeof donnees.jokers_restants !== 'number') {
        throw new Error('Réponse du serveur invalide.');
    }

    return donnees;
}
