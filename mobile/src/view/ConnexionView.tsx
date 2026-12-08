import {Text, TextInput, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import { couleurs, styles } from './ConnexionView.styles';
import BoutonPrincipal from '@/components/BoutonPrincipal';
import { useConnexionController } from '@/controller/useConnexionController';
import { Image } from 'expo-image';
import { Link } from 'expo-router';


export default function ConnexionView() {
    const {
        email,
        setEmail,
        motDePasse,
        setMotDePasse,
        message,
        enCours,
        formulaireComplet,
        gererConnexion,
    } = useConnexionController();

    return (
        <SafeAreaView style={styles.ecran}>
            <Image
                source={require('../../assets/images/logo-clavier-or.webp')}
                style={styles.logo}
                contentFit="contain"
                accessibilityLabel="Le Clavier d’Or"
            />
            <Text style={styles.titre}>Content de te revoir</Text>
            <Text style={styles.sousTitre}>
                Connecte-toi pour reprendre ta progression.
            </Text>
            <Text style={styles.libelle}>Adresse e-mail</Text>
            <TextInput
                style={styles.champ}
                accessibilityLabel="Adresse e-mail"
                placeholder="nom@exemple.fr"
                placeholderTextColor={couleurs.secondaire}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
            />
            <Text style={styles.libelle}>Mot de passe</Text>
            <TextInput
                style={styles.champ}
                accessibilityLabel="Mot de passe"
                placeholder="Ton mot de passe"
                placeholderTextColor={couleurs.secondaire}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                secureTextEntry
                value={motDePasse}
                onChangeText={setMotDePasse}
            />
            <Link href="/mot-de-passe-oublie" style={styles.lienOublie}>
                Mot de passe oublié ?
            </Link>
            <View style={styles.actions}>
                <BoutonPrincipal
                    libelle={enCours ? 'Connexion en cours…' : 'Se connecter'}
                    desactive={!formulaireComplet || enCours}
                    onPress={gererConnexion}
                />
                {message !== '' && (
                    <Text style={styles.sousTitre}>{message}</Text>
                )}
            </View>
            <View style={styles.piedInscription}>
                <Text style={styles.textePiedInscription}>Pas encore de compte ?</Text>

                <Link href="/inscription" style={styles.lienInscription}>
                    Créer un compte
                </Link>
            </View>
        </SafeAreaView>
    );
}