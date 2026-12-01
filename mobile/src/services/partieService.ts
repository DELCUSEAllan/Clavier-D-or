type ResultatDemarrage =
    | { type: 'demarree'; partieId: number }
    | {
    type: 'existante';
    partieId: number;
    action: 'reprendre' | 'continuer';
};

export async function demarrerPartie(jeton: string): Promise<ResultatDemarrage> {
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
            body: JSON.stringify({ role: 'mobile', numero_niveau: 1 }),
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