import {ScrollView, Text, TextInput, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Link} from 'expo-router';

import BoutonPrincipal from '@/components/commun/BoutonPrincipal';
import LogoClavierOr from '@/components/commun/LogoClavierOr';
import {useConnexionController} from '@/controllers/useConnexionController';


import {couleurs} from '@/theme/couleurs';
import {styles} from './Authentification.styles';

export default function ConnexionView() {
    const {
        email,
        motDePasse,
        messageErreur,
        enCours,
        formulaireComplet,
        modifierAdresseEmail,
        modifierMotDePasse,
        gererConnexion,
    } = useConnexionController();

    return (
        <SafeAreaView style={styles.ecran}>
            <ScrollView
                contentContainerStyle={styles.contenu}
                keyboardShouldPersistTaps="handled"
                automaticallyAdjustKeyboardInsets
            >
                <LogoClavierOr/>

                <Text style={styles.titre}>
                    Content de te revoir
                </Text>

                <Text style={styles.sousTitre}>
                    Connecte-toi pour reprendre ta progression !
                </Text>

                <Text style={styles.libelle}>
                    Adresse e-mail
                </Text>

                <TextInput
                    style={styles.champ}
                    accessibilityLabel="Adresse e-mail"
                    placeholder="nom@exemple.fr"
                    placeholderTextColor={couleurs.secondaire}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    editable={!enCours}
                    value={email}
                    onChangeText={modifierAdresseEmail}
                />

                <Text style={styles.libelle}>
                    Mot de passe
                </Text>

                <TextInput
                    style={styles.champ}
                    accessibilityLabel="Mot de passe"
                    placeholder="Ton mot de passe"
                    placeholderTextColor={couleurs.secondaire}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="current-password"
                    secureTextEntry
                    editable={!enCours}
                    value={motDePasse}
                    onChangeText={modifierMotDePasse}
                    onSubmitEditing={gererConnexion}
                />

                {messageErreur !== '' && (
                    <Text
                        accessibilityRole="alert"
                        accessibilityLiveRegion="polite"
                        style={styles.messageErreur}
                    >
                        {messageErreur}
                    </Text>
                )}

                <Link
                    href="/mot-de-passe-oublie"
                    style={styles.lienOublie}
                >
                    Mot de passe oublié ?
                </Link>

                <View style={styles.actions}>
                    <BoutonPrincipal
                        libelle={
                            enCours
                                ? 'Connexion en cours…'
                                : 'Se connecter'
                        }
                        desactive={!formulaireComplet || enCours}
                        onPress={gererConnexion}
                    />
                </View>

                <View style={styles.piedInscription}>
                    <Text style={styles.textePiedInscription}>
                        Pas encore de compte ?
                    </Text>

                    <Link
                        href="/inscription"
                        style={styles.lienInscription}
                    >
                        Créer un compte
                    </Link>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
