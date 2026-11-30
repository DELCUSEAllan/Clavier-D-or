import type {DemandeConnexion, ReponseConnexion,} from '@/models/authentification';

export async function connecter(
    demande: DemandeConnexion,
): Promise<ReponseConnexion> {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL;

    if (!apiUrl) {
        throw new Error("L’adresse de l’API n’est pas configurée.");
    }

    let reponse: Response;

    try {
        reponse = await fetch(`${apiUrl.replace(/\/+$/, '')}/connexion`, {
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
            throw new Error('Vérifie ton adresse e-mail et ton mot de passe.');
        }

        if (reponse.status === 429) {
            throw new Error('Trop de tentatives. Réessaie dans un instant.');
        }

        throw new Error('La connexion a échoué. Réessaie plus tard.');
    }

    return reponse.json();
}

export async function demanderReinitialisation(email: string): Promise<string> {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL;

    if (!apiUrl) {
        throw new Error("L’adresse de l’API n’est pas configurée.");
    }

    let reponse: Response;

    try {
        reponse = await fetch(
            `${apiUrl.replace(/\/+$/, '')}/mot-de-passe/oublie`,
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