import {Pressable, ScrollView, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import LogoClavierOr from '@/components/LogoClavierOr';
import {useProfilController} from '@/controller/useProfilController';

import {styles} from './ProfilView.styles';

export default function ProfilView() {
    const {
        utilisateur,
        enCours,
        messageErreur,
        gererDeconnexion,
    } = useProfilController();

    if (!utilisateur) {
        return null;
    }

    return (
        <SafeAreaView
            style={styles.ecran}
            edges={['top', 'left', 'right']}
        >
            <ScrollView
                contentContainerStyle={styles.contenu}
                showsVerticalScrollIndicator={false}
            >
                <LogoClavierOr/>

                <Text accessibilityRole="header" style={styles.titre}>
                    Profil
                </Text>

                <View style={styles.carte}>
                    <Text style={styles.libelle}>Pseudo</Text>

                    <Text style={styles.pseudo}>
                        {utilisateur.pseudo}
                    </Text>

                    <Pressable
                        accessibilityRole="button"
                        accessibilityState={{disabled: enCours}}
                        disabled={enCours}
                        onPress={gererDeconnexion}
                        style={({pressed}) => [
                            styles.boutonDeconnexion,
                            (pressed || enCours) && styles.boutonPresse,
                        ]}
                    >
                        <Text style={styles.texteDeconnexion}>
                            {enCours
                                ? 'Déconnexion…'
                                : 'Se déconnecter'}
                        </Text>
                    </Pressable>

                    {messageErreur !== '' && (
                        <Text
                            accessibilityRole="alert"
                            style={styles.erreur}
                        >
                            {messageErreur}
                        </Text>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}