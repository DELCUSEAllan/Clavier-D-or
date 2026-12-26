import type {Progression} from '@/models/progression';
import type {RequeteAuthentifiee} from '@/models/api';

export async function recupererProgression(
    requete: RequeteAuthentifiee,
): Promise<Progression> {
    const reponse = await requete('/progression');

    if (!reponse.ok) {
        throw new Error('Impossible de récupérer ta progression.');
    }

    return reponse.json();
}