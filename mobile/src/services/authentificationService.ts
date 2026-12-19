import type {DemandeConnexion, ReponseConnexion,} from '@/models/authentification';
import type {RequeteAuthentifiee} from '@/services/apiService';
import {obtenirAdresseApi} from '@/config/api';


export async function connecter(
    demande: DemandeConnexion,
): Promise<ReponseConnexion> {
    const apiUrl = obtenirAdresseApi();

    let reponse: Response;

    try {
        reponse = await fetch(`${apiUrl}/connexion`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(demande),
        });
    } catch {
        throw new Error('Impossible de joindre le serveur.');
    }

    if (!reponse.ok) {
        if (reponse.status === 401 || reponse.status === 422) {
            throw new Error(
                'Adresse e-mail ou mot de passe incorrect. ' +
                'Si tu ne possèdes pas encore de compte, inscris-toi.'
            );
        }

        if (reponse.status === 429) {
            throw new Error('Trop de tentatives. Réessaie dans un instant.');
        }

        throw new Error('La connexion a échoué. Réessaie plus tard.');
    }

    return reponse.json();
}

export async function demanderReinitialisation(email: string): Promise<string> {
    const apiUrl = obtenirAdresseApi();

    let reponse: Response;

    try {
        reponse = await fetch(
            `${apiUrl}/mot-de-passe/oublie`,
            {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: email.trim() }),
            },
        );
    } catch {
        throw new Error('Impossible de joindre le serveur.');
    }

    if (reponse.status === 422) {
        throw new Error('Vérifie le format de ton adresse e-mail.');
    }

    if (reponse.status === 429) {
        throw new Error('Trop de tentatives. Réessaie dans un instant.');
    }

    if (!reponse.ok) {
        throw new Error('La demande a échoué. Réessaie plus tard.');
    }

    const resultat: { message: string } = await reponse.json();
    return resultat.message;
}

export type DemandeInscription = {
    pseudo: string;
    email: string;
    mot_de_passe: string;
    mot_de_passe_confirmation: string;
};

export async function inscrire(demande: DemandeInscription): Promise<void> {
    const apiUrl = obtenirAdresseApi();

    let reponse: Response;

    try {
        reponse = await fetch(`${apiUrl}/inscription`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(demande),
        });
    } catch {
        throw new Error('Impossible de joindre le serveur.');
    }

    if (reponse.status === 422) {
        const resultat: { errors?: Record<string, string[]> } =
            await reponse.json().catch(() => ({}));

        const premierMessage = Object.values(resultat.errors ?? {}).flat()[0];
        throw new Error(premierMessage ?? 'Vérifie les champs du formulaire.');
    }

    if (reponse.status === 429) {
        throw new Error('Trop de tentatives. Réessaie dans un instant.');
    }

    if (!reponse.ok) {
        throw new Error('Impossible de créer le compte pour le moment.');
    }
}

export async function deconnecter(
    requete: RequeteAuthentifiee,
): Promise<void> {
    const reponse = await requete('/deconnexion', {
        method: 'POST',
    });

    if (!reponse.ok && reponse.status !== 401) {
        throw new Error('La déconnexion a échoué. Réessaie.');
    }
}