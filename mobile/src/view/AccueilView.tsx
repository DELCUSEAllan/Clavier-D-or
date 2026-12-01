import { useState } from 'react';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BoutonPrincipal from '@/components/BoutonPrincipal';
import { useSession } from '@/context/SessionContext';
import { demarrerPartie } from '@/services/partieService';

import { styles } from './AccueilView.styles';

export default function AccueilView() {
    const { session } = useSession();
    const [enCours, setEnCours] = useState(false);
    const [message, setMessage] = useState('');

    async function jouer() {
        if (!session || enCours) return;

        setEnCours(true);
        setMessage('');

        try {
            const resultat = await demarrerPartie(
                session.authentification.jeton_acces,
            );

            if (resultat.type === 'demarree') {
                setMessage(`Partie n°${resultat.partieId} démarrée !`);
            } else if (resultat.action === 'reprendre') {
                setMessage('Tu as déjà une partie en cours.');
            } else {
                setMessage('Niveau réussi ! Ta partie attend le niveau suivant.');
            }
        } catch (erreur) {
            setMessage(
                erreur instanceof Error ? erreur.message : 'Une erreur est survenue.',
            );
        } finally {
            setEnCours(false);
        }
    }

    return (
        <SafeAreaView style={styles.ecran}>
            <Text style={styles.marque}>LE CLAVIER D’OR</Text>
            <Text accessibilityRole="header" style={styles.titre}>
                {session ? `Bienvenue, ${session.utilisateur.pseudo} !` : 'Bienvenue !'}
            </Text>

            {session && (
                <BoutonPrincipal
                    libelle={enCours ? 'Démarrage…' : 'Jouer'}
                    desactive={enCours}
                    onPress={jouer}
                />
            )}

            {message !== '' && (
                <Text accessibilityLiveRegion="polite" style={styles.marque}>
                    {message}
                </Text>
            )}
        </SafeAreaView>
    );
}