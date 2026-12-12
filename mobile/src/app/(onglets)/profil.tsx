import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSession } from '@/context/SessionContext';
import { styles } from '@/view/ProfilView.styles';

import { deconnecter } from '@/services/authentificationService';


export default function Profil() {
    const { session, fermerSession, requeteAuthentifiee } = useSession();
    const [enCours, setEnCours] = useState(false);
    const [message, setMessage] = useState('');

    async function gererDeconnexion() {
        if (!session || !requeteAuthentifiee || enCours) return;

        setEnCours(true);
        setMessage('');

        try {
            await deconnecter(requeteAuthentifiee);
            fermerSession();
            router.replace('/connexion');
        } catch (erreur) {
            setMessage(
                erreur instanceof Error ? erreur.message : 'La déconnexion a échoué.',
            );
        } finally {
            setEnCours(false);
        }
    }

    return (
        <SafeAreaView style={styles.ecran} edges={['top', 'left', 'right']}>
            <Text style={styles.titre}>Profil</Text>

            {session ? (
                <View style={styles.carte}>
                    <Text style={styles.libelle}>Pseudo</Text>
                    <Text style={styles.pseudo}>
                        {session.utilisateur.pseudo}
                    </Text>
                    <Pressable
                        accessibilityRole="button"
                        disabled={enCours}
                        onPress={gererDeconnexion}
                        style={({ pressed }) => [
                            styles.boutonDeconnexion,
                            (pressed || enCours) && { opacity: 0.6 },
                        ]}
                    >
                        <Text style={styles.texteDeconnexion}>
                            {enCours ? 'Déconnexion…' : 'Se déconnecter'}
                        </Text>
                    </Pressable>

                    {message !== '' && (
                        <Text accessibilityRole="alert" style={styles.libelle}>
                            {message}
                        </Text>
                    )}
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