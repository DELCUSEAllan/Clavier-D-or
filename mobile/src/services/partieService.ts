import type {RequeteAuthentifiee} from '@/services/apiService';

export type RoleJoueur = 'front' | 'back' | 'mobile';

type ResultatDemarrage =
    | { type: 'demarree'; partieId: number }
    | {
    type: 'existante';
    partieId: number;
    action: 'reprendre' | 'continuer';
};

export type PartieActuelle = {
    partie: {
        id: number;
        niveau_actuel: number;
        jokers_restants: number;
    };
    theme: string | null;
    action_attendue: 'reprendre' | 'continuer';
};

export type EtatJoker = {
    utilise: boolean;
    premiere_lettre: string | null;
    protection_active: boolean;
    rattrapage_utilise: boolean;
};

export type QuestionPartie = {
    question_posee_id: number;
    ordre: number;
    intitule: string;
    type_question: string;
    propositions: string[];
};

export type ReponseQuestionSuivante =
    | {
    terminee: true;
    message: string;
}
    | {
    terminee: false;
    theme: string | null;
    role: RoleJoueur;
    niveau_actuel: number;
    numero_question: number;
    score_total: number;
    vies_restantes: number;
    jokers_restants: number;
    joker: EtatJoker;
    question: QuestionPartie;
};

export type CorrectionReponse = {
    est_correcte: boolean;
    reponse_correcte: string;
    points_gagnes: number;
    niveau_termine: boolean;
    niveau_reussi: boolean | null;
    bonnes_reponses_niveau: number;
    erreurs_niveau: number;
    mention: string | null;
    score_niveau: number;
    meilleur_score_niveau: number | null;
    score_global: number;
    score_total: number;
    vies_restantes: number;
    est_rejeu: boolean;
    trophee_platine_debloque: boolean;

    statut_partie:
        | 'en_cours'
        | 'niveau_reussi'
        | 'perdue'
        | 'rejeu_reussi'
        | 'gagnee';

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

export type ResultatJoker = {
    message: string;
    jokers_restants: number;
    premiere_lettre?: string;
    protection_active?: boolean;
    question?: QuestionPartie;
};

export async function demarrerPartie(
    requete: RequeteAuthentifiee,
    role: RoleJoueur = 'mobile',
    numeroNiveau?: number,
    rejeu?: { partieConfirmee: PartieActuelle | null },
): Promise<ResultatDemarrage> {
    const reponse = await requete('/parties/demarrer', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            role,
            numero_niveau: numeroNiveau,
            est_rejeu: rejeu ? true : undefined,
            partie_a_abandonner: rejeu?.partieConfirmee?.partie.id,
            niveau_a_abandonner: rejeu?.partieConfirmee?.partie.niveau_actuel,
        }),
    });

    const donnees = await reponse.json().catch(() => null);
    const partieId = donnees?.partie?.id;

    if (reponse.status === 201 && typeof partieId === 'number') {
        return {type: 'demarree', partieId};
    }

    if (rejeu && reponse.status === 409) {
        throw new Error(donnees?.message || 'Ta partie a changé. Vérifie ta progression.');
    }

    const action = donnees?.action_attendue;

    if (
        reponse.status === 409 &&
        typeof partieId === 'number' &&
        (action === 'reprendre' || action === 'continuer')
    ) {
        return {type: 'existante', partieId, action};
    }

    if (
        (reponse.status === 403 || reponse.status === 422) &&
        typeof donnees?.message === 'string'
    ) {
        throw new Error(donnees.message);
    }

    throw new Error('Impossible de démarrer la partie.');
}

export async function recupererPartieActuelle(
    requete: RequeteAuthentifiee,
): Promise<PartieActuelle | null> {
    const reponse = await requete('/parties/actuelle');

    if (!reponse.ok) {
        throw new Error('Impossible de récupérer ta partie en cours.');
    }

    const donnees: PartieActuelle | { partie: null } =
        await reponse.json();

    return donnees.partie === null ? null : donnees;
}

export async function recupererQuestionSuivante(
    requete: RequeteAuthentifiee,
    partieId: number,
): Promise<ReponseQuestionSuivante> {
    const reponse = await requete(
        `/parties/${partieId}/question-suivante`,
    );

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

export async function repondreQuestion(
    requete: RequeteAuthentifiee,
    partieId: number,
    questionId: number,
    choix: string,
): Promise<CorrectionReponse | RattrapageReponse> {
    const reponse = await requete(`/parties/${partieId}/repondre`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            question_posee_id: questionId,
            reponse: choix,
        }),
    });

    if (!reponse.ok) {
        throw new Error(
            'Impossible de valider la réponse. Reviens à la partie pour vérifier son état.',
        );
    }

    return reponse.json();
}

export async function continuerPartie(
    requete: RequeteAuthentifiee,
    partieId: number,
): Promise<void> {
    const reponse = await requete(`/parties/${partieId}/continuer`, {
        method: 'POST',
    });

    if (!reponse.ok) {
        const donnees = await reponse.json().catch(() => null);

        throw new Error(
            typeof donnees?.message === 'string'
                ? donnees.message
                : 'Impossible de démarrer le niveau suivant.',
        );
    }
}

export async function utiliserJoker(
    requete: RequeteAuthentifiee,
    partieId: number,
    questionId: number,
): Promise<ResultatJoker> {
    const reponse = await requete(`/parties/${partieId}/joker`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            question_posee_id: questionId,
        }),
    });

    const donnees = await reponse.json().catch(() => null);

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
