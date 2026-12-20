import {useState} from 'react';
import {Text, TextInput, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Link} from 'expo-router';

import BoutonPrincipal from '@/components/BoutonPrincipal';
import {demanderReinitialisation} from '@/services/authentificationService';
import { couleurs } from '@/theme/couleurs';
import { styles } from './ConnexionView.styles';

export default function MotDePasseOublieView() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [enCours, setEnCours] = useState(false);

    async function envoyerDemande() {
        if (!email.trim() || enCours) return;

        setEnCours(true);
        setMessage('');

        try {
            setMessage(await demanderReinitialisation(email));
        } catch (erreur) {
            setMessage(
                erreur instanceof Error
                    ? erreur.message
                    : 'Impossible d’envoyer la demande.',
            );
        } finally {
            setEnCours(false);
        }
    }

    return (
        <SafeAreaView style={styles.ecran}>
            <Text style={styles.titre}>Mot de passe oublié ?</Text>
            <Text style={styles.sousTitre}>
                Saisis ton adresse e-mail pour recevoir un lien de réinitialisation.
            </Text>

            <Text style={styles.libelle}>Adresse e-mail</Text>
            <TextInput
                style={styles.champ}
                accessibilityLabel="Adresse e-mail"
                placeholder="nom@exemple.fr"
                placeholderTextColor={couleurs.secondaire}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
            />

            <View style={styles.actions}>
                <BoutonPrincipal
                    libelle={enCours ? 'Envoi en cours…' : 'Envoyer le lien'}
                    desactive={!email.trim() || enCours}
                    onPress={envoyerDemande}
                />

                {message !== '' && (
                    <Text style={styles.sousTitre} accessibilityLiveRegion="polite">
                        {message}
                    </Text>
                )}

                <Link href="/connexion" replace style={styles.boutonRetour}>
                    Retour à la connexion
                </Link>
            </View>
        </SafeAreaView>
    );
}