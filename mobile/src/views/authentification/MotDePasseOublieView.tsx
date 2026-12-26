import {useMotDePasseOublieController} from '@/controllers/useMotDePasseOublieController';
import LogoClavierOr from '@/components/commun/LogoClavierOr';
import {ScrollView, Text, TextInput, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {router} from 'expo-router';

import BoutonPrincipal from '@/components/commun/BoutonPrincipal';
import { couleurs } from '@/theme/couleurs';
import { styles } from './Authentification.styles';

export default function MotDePasseOublieView() {
    const {
        email,
        setEmail,
        message,
        enCours,
        envoyerDemande,
    } = useMotDePasseOublieController();

    return (
        <SafeAreaView style={styles.ecran}>
            <ScrollView
                contentContainerStyle={styles.contenu}
                keyboardShouldPersistTaps="handled"
                automaticallyAdjustKeyboardInsets
            >
                <LogoClavierOr />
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

                    <BoutonPrincipal
                        libelle="Retour à la connexion"
                        variante="secondaire"
                        desactive={enCours}
                        onPress={() => router.replace('/connexion')}
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
