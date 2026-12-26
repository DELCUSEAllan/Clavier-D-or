import {useState} from 'react';
import {router} from 'expo-router';
import LogoClavierOr from '@/components/commun/LogoClavierOr';
import {Platform, ScrollView, Text, TextInput, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import BoutonPrincipal from '@/components/commun/BoutonPrincipal';
import {inscrire} from '@/services/authentificationService';
import {couleurs} from '@/theme/couleurs';
import {styles} from './Authentification.styles';
import ChampMotDePasse from "@/components/commun/ChampMotDePasse";

const champs = [
    {cle: 'pseudo', libelle: 'Pseudo'},
    {cle: 'email', libelle: 'Adresse e-mail'},
    {cle: 'mot_de_passe', libelle: 'Mot de passe'},
    {cle: 'mot_de_passe_confirmation', libelle: 'Confirmer le mot de passe'},
] as const;

export default function InscriptionView() {
    const [formulaire, setFormulaire] = useState({
        pseudo: '',
        email: '',
        mot_de_passe: '',
        mot_de_passe_confirmation: '',
    });
    const [enCours, setEnCours] = useState(false);
    const [message, setMessage] = useState('');
    const [champActif, setChampActif] = useState<(typeof champs)[number]['cle'] | null>(null);

    const formulaireComplet =
        formulaire.pseudo.trim() !== '' &&
        formulaire.email.trim() !== '' &&
        formulaire.mot_de_passe !== '' &&
        formulaire.mot_de_passe_confirmation !== '';

    async function envoyerInscription() {
        if (!formulaireComplet || enCours) return;

        if (formulaire.mot_de_passe !== formulaire.mot_de_passe_confirmation) {
            setMessage('Les deux mots de passe doivent être identiques.');
            return;
        }

        setEnCours(true);
        setMessage('');

        try {
            await inscrire({
                ...formulaire,
                pseudo: formulaire.pseudo.trim(),
                email: formulaire.email.trim(),
            });
            router.replace('/connexion');
        } catch (erreur) {
            setMessage(
                erreur instanceof Error ? erreur.message : 'L’inscription a échoué.',
            );
        } finally {
            setEnCours(false);
        }
    }

    return (
        <SafeAreaView style={styles.ecran}>
            <ScrollView
                contentContainerStyle={styles.contenu}
                keyboardShouldPersistTaps="handled"
                automaticallyAdjustKeyboardInsets
            >
                <LogoClavierOr />
                <Text style={styles.titre}>Créer un compte de pilote</Text>

                {champs.map(({ cle, libelle }) => {
                    const estMotDePasse =
                        cle === 'mot_de_passe' || cle === 'mot_de_passe_confirmation';

                    const Champ = estMotDePasse ? ChampMotDePasse : TextInput;

                    return (
                        <View key={cle}>
                            <Text style={styles.libelle}>{libelle}</Text>

                            <View
                                style={[
                                    styles.cadreChamp,
                                    champActif === cle && styles.champActif,
                                ]}
                            >
                                <Champ
                                    style={[
                                        styles.champ,
                                        styles.saisieSansCadre,
                                        Platform.OS === 'web' && { outlineWidth: 0 },
                                    ]}
                                    accessibilityLabel={libelle}
                                    placeholder={libelle}
                                    placeholderTextColor={couleurs.secondaire}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    keyboardType={cle === 'email' ? 'email-address' : 'default'}
                                    autoComplete={estMotDePasse ? 'new-password' : undefined}
                                    value={formulaire[cle]}
                                    onChangeText={(valeur: string) =>
                                        setFormulaire((actuel) => ({ ...actuel, [cle]: valeur }))
                                    }
                                    onFocus={() => setChampActif(cle)}
                                    onBlur={() => setChampActif(null)}
                                />
                            </View>
                        </View>
                    );
                })}

                <View style={styles.actions}>
                    <BoutonPrincipal
                        libelle={enCours ? 'Création en cours…' : 'Créer mon compte'}
                        desactive={!formulaireComplet || enCours}
                        onPress={envoyerInscription}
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
