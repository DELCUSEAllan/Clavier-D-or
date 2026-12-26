import {useLocalSearchParams} from 'expo-router';

import {useSession} from '@/contexts/SessionContext';
import PartieView from '@/views/partie/PartieView';

export default function EcranPartie() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const {session, requeteAuthentifiee} = useSession();

    const partieId = /^\d+$/.test(id ?? '') ? Number(id) : NaN;

    return (
        <PartieView
            key={`${partieId}-${session?.utilisateur.id ?? ''}`}
            partieId={partieId}
            requete={requeteAuthentifiee}
        />
    );
}