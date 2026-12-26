import {useAccueilController} from '@/controllers/useAccueilController';
import {ActivityIndicator, ScrollView, Text, View,} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import LogoClavierOr from '@/components/commun/LogoClavierOr';
import BoutonPrincipal from '@/components/commun/BoutonPrincipal';
import PanneauSpatial from '@/components/commun/PanneauSpatial';

import {couleurs} from '@/theme/couleurs';
import {styles} from './AccueilView.styles';

function determinerLibelleJokersRestants(
    nombreJokers: number,
): string {
    if (nombreJokers === 0) {
        return 'Aucun joker restant';
    }

    if (nombreJokers === 1) {
        return '1 joker restant';
    }

    return `${nombreJokers} jokers restants`;
}

export default function AccueilView() {
    const {
        session,
        resultatLecture,
        partieActuelle,
        niveauReussi,
        enCours,
        message,
        actualiserPartie,
        ouvrirChoixDuRole,
        ouvrirPartieActuelle,
    } = useAccueilController();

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

                <Text
                    accessibilityRole="header"
                    style={styles.titre}
                >
                    {session
                        ? `Bienvenue, ${session.utilisateur.pseudo} !`
                        : 'Bienvenue !'}
                </Text>

                {session && !resultatLecture && (
                    <View style={styles.chargement}>
                        <ActivityIndicator
                            size="large"
                            color={couleurs.or}
                            accessibilityLabel="Chargement de la partie"
                        />
                    </View>
                )}

                {session &&
                    resultatLecture &&
                    'erreur' in resultatLecture && (
                        <PanneauSpatial
                            couleurAccent={couleurs.rouge}
                            style={styles.cartePartie}
                        >
                            <Text
                                accessibilityRole="alert"
                                style={styles.erreur}
                            >
                                {resultatLecture.erreur}
                            </Text>

                            <BoutonPrincipal
                                libelle="Réessayer"
                                onPress={actualiserPartie}
                            />
                        </PanneauSpatial>
                    )}

                {session && partieActuelle && (
                    <PanneauSpatial
                        principal
                        couleurAccent={couleurs.or}
                        style={styles.cartePartie}
                    >
                        <Text style={styles.marque}>
                            PARTIE EN COURS
                        </Text>

                        <View style={styles.informationsNiveau}>
                            <Text style={styles.titrePartie}>
                                Niveau {partieActuelle.partie.niveau_actuel}
                            </Text>

                            {partieActuelle.theme && (
                                <Text style={styles.theme}>
                                    {partieActuelle.theme}
                                </Text>
                            )}
                        </View>

                        {niveauReussi ? (
                            <Text style={styles.niveauReussi}>
                                Niveau réussi !
                            </Text>
                        ) : (
                            <Text style={styles.infoPartie}>
                                {determinerLibelleJokersRestants(
                                    partieActuelle.partie.jokers_restants,
                                )}
                            </Text>
                        )}

                        <BoutonPrincipal
                            libelle={
                                niveauReussi
                                    ? `Passer au niveau ${partieActuelle.partie.niveau_actuel + 1}`
                                    : 'Reprendre la partie'
                            }
                            chargement={enCours}
                            onPress={ouvrirPartieActuelle}
                        />
                    </PanneauSpatial>
                )}

                {session &&
                    resultatLecture &&
                    'partie' in resultatLecture &&
                    !partieActuelle && (
                        <PanneauSpatial
                            couleurAccent={couleurs.bleu}
                            style={styles.cartePartie}
                        >
                            <Text style={styles.marque}>
                                NOUVELLE MISSION
                            </Text>

                            <Text style={styles.titrePartie}>
                                Prêt à décoller ?
                            </Text>

                            <Text style={styles.infoPartie}>
                                Choisis ton rôle et relève les défis
                                pour décrocher le Clavier d’Or.
                            </Text>

                            <BoutonPrincipal
                                libelle="Nouvelle partie"
                                desactive={enCours}
                                onPress={ouvrirChoixDuRole}
                            />
                        </PanneauSpatial>
                    )}

                {message !== '' && (
                    <Text
                        accessibilityLiveRegion="polite"
                        style={[
                            styles.erreur,
                            styles.messageErreur,
                        ]}
                    >
                        {message}
                    </Text>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}