import { useLocalSearchParams } from 'expo-router';

import { useSession } from '@/context/SessionContext';
import PartieView from '@/view/PartieView';

export default function EcranPartie() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { session } = useSession();

    const partieId = /^\d+$/.test(id ?? '') ? Number(id) : NaN;
    const jeton = session?.authentification.jeton_acces;

    return (
        <PartieView
            key={`${partieId}-${session?.utilisateur.pseudo ?? ''}`}
            partieId={partieId}
            jeton={jeton}
        />
    );
}