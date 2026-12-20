import type {ReponseHistorique, StatistiquesJoueur,} from '@/models/statistiques';

import type {RequeteAuthentifiee} from '@/services/apiService';

export async function recupererHistoriqueDuJoueur(
    requete: RequeteAuthentifiee,
    page: number = 1,
): Promise<ReponseHistorique> {
    const reponse = await requete(
        `/historique?page=${page}`,
    );

    if (!reponse.ok) {
        throw new Error(
            'Impossible de récupérer les statistiques du joueur.',
        );
    }

    return reponse.json();
}

export async function recupererStatistiquesDuJoueur(
    requete: RequeteAuthentifiee,
): Promise<StatistiquesJoueur> {
    const historique = await recupererHistoriqueDuJoueur(
        requete,
    );

    return historique.statistiques;
}