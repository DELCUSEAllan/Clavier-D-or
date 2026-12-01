import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSession } from '@/context/SessionContext';
import { styles } from '@/view/ProfilView.styles';

export default function Profil() {
    const { session } = useSession();

    return (
        <SafeAreaView style={styles.ecran} edges={['top', 'left', 'right']}>
            <Text style={styles.titre}>Profil</Text>

            {session ? (
                <View style={styles.carte}>
                    <Text style={styles.libelle}>Pseudo</Text>
                    <Text style={styles.pseudo}>
                        {session.utilisateur.pseudo}
                    </Text>
                </View>
            ) : (
                <View style={styles.carte}>
                    <Text style={styles.libelle}>
                        Connecte-toi pour voir ton profil.
                    </Text>

                    <Link
                        href="/connexion"
                        style={styles.lien}
                        onPress={() => {
                            if (typeof document !== 'undefined') {
                                const element = document.activeElement;
                                if (element instanceof HTMLElement) {
                                    element.blur();
                                }
                            }
                        }}
                    >
                        Se connecter
                    </Link>
                </View>
            )}
        </SafeAreaView>
    );
}