import type { JetonsAuthentification } from '@/models/authentification';

export type RequeteAuthentifiee = (
    chemin: string,
    options?: RequestInit,
) => Promise<Response>;

export function creerClientApi(
    jetonsInitiaux: JetonsAuthentification,
    actualiserJetons: (jetons: JetonsAuthentification) => void,
    fermerSession: () => void,
) {
    let jetons = jetonsInitiaux;
    let renouvellement: Promise<void> | null = null;
    let actif = true;

    function obtenirAdresseApi(): string {
        const apiUrl = process.env.EXPO_PUBLIC_API_URL;

        if (!apiUrl) {
            throw new Error('L’adresse de l’API n’est pas configurée.');
        }

        return apiUrl.replace(/\/+$/, '');
    }

    async function renouvelerJetons(): Promise<void> {
        const apiUrl = obtenirAdresseApi();

        const reponse = await fetch(`${apiUrl}/jetons/rafraichir`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${jetons.jeton_actualisation}`,
            },
        }).catch(() => {
            throw new Error('Impossible de joindre le serveur.');
        });

        if (!actif) {
            throw new Error('Session fermée.');
        }

        if (reponse.status === 401 || reponse.status === 403) {
            actif = false;
            fermerSession();

            throw new Error('Ta session a expiré. Reconnecte-toi.');
        }

        if (!reponse.ok) {
            throw new Error('Impossible de renouveler ta session.');
        }

        const donnees = await reponse.json();

        if (
            !donnees?.authentification?.jeton_acces ||
            !donnees?.authentification?.jeton_actualisation
        ) {
            throw new Error('Réponse d’authentification invalide.');
        }

        if (!actif) {
            throw new Error('Session fermée.');
        }

        jetons = donnees.authentification;
        actualiserJetons(jetons);
    }

    async function envoyerRequete(
        chemin: string,
        options: RequestInit,
        jeton: string,
    ): Promise<Response> {
        const apiUrl = obtenirAdresseApi();

        const headers = new Headers(options.headers);

        headers.set('Accept', 'application/json');
        headers.set('Authorization', `Bearer ${jeton}`);

        return fetch(`${apiUrl}${chemin}`, {
            ...options,
            headers,
        }).catch(() => {
            throw new Error('Impossible de joindre le serveur.');
        });
    }

    async function requeteAuthentifiee(
        chemin: string,
        options: RequestInit = {},
    ): Promise<Response> {
        if (!actif) {
            throw new Error('Session fermée.');
        }

        const jetonUtilise = jetons.jeton_acces;

        const reponse = await envoyerRequete(
            chemin,
            options,
            jetonUtilise,
        );

        if (!actif) {
            throw new Error('Session fermée.');
        }

        if (reponse.status !== 401) {
            return reponse;
        }

        // Une autre requête a peut-être déjà renouvelé les jetons.
        if (jetonUtilise === jetons.jeton_acces) {
            if (!renouvellement) {
                renouvellement = renouvelerJetons().finally(() => {
                    renouvellement = null;
                });
            }

            await renouvellement;
        }

        if (!actif) {
            throw new Error('Session fermée.');
        }

        // Une seule nouvelle tentative.
        const nouvelleReponse = await envoyerRequete(
            chemin,
            options,
            jetons.jeton_acces,
        );

        if (!actif) {
            throw new Error('Session fermée.');
        }

        return nouvelleReponse;
    }

    function desactiver(): void {
        actif = false;
    }

    return {
        requeteAuthentifiee,
        desactiver,
    };
}