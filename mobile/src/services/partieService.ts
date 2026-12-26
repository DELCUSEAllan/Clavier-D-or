import type {
    RoleJoueur,
    ResultatDemarrage,
    PartieActuelle,
    ReponseQuestionSuivante,
    CorrectionReponse,
    RattrapageReponse,
    ResultatJoker,
} from '@/models/partie';
import type {RequeteAuthentifiee} from '@/models/api';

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
