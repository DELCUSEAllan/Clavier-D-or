import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSession } from '@/context/SessionContext';
import { styles } from './AccueilView.styles';

export default function AccueilView() {
    const { session } = useSession();

    return (
        <SafeAreaView style={styles.ecran}>
            <Text style={styles.marque}>LE CLAVIER D’OR</Text>
            <Text accessibilityRole="header" style={styles.titre}>
                {session ? `Bienvenue, ${session.utilisateur.pseudo} !` : 'Bienvenue !'}
            </Text>
        </SafeAreaView>
    );
}