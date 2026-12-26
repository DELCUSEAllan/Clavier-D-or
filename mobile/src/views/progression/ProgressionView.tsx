import {useState} from 'react';
import {ActivityIndicator, ScrollView, Text, View} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import TropheePlatine from '@/components/platine/TropheePlatine';
import BoutonPrincipal from '@/components/commun/BoutonPrincipal';
import CarteNiveau from '@/components/progression/CarteNiveau';
import LogoClavierOr from '@/components/commun/LogoClavierOr';
import PanneauSpatial from '@/components/commun/PanneauSpatial';

import {useProgressionController} from '@/controllers/useProgressionController';

import {couleurs} from '@/theme/couleurs';
import {styles} from './ProgressionView.styles';

export default function ProgressionView() {
    const [tropheeVisible, setTropheeVisible] = useState(false);

    const {
        donnees,
        niveauActif,
        chargement,
        niveauEnCours,
        erreur,
        jouerNiveau,
        reessayer,
    } = useProgressionController();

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
                    Progression
                </Text>

                {chargement && (
                    <ActivityIndicator
                        size="large"
                        color={couleurs.or}
                        style={styles.chargement}
                        accessibilityLabel="Chargement de la progression"
                    />
                )}

                {erreur !== '' && (
                    <View>
                        <Text
                            accessibilityLiveRegion="polite"
                            style={styles.erreur}
                        >
                            {erreur}
                        </Text>

                        {!donnees && (
                            <BoutonPrincipal
                                libelle="Réessayer"
                                onPress={reessayer}
                            />
                        )}
                    </View>
                )}

                {donnees && (
                    <>
                        <PanneauSpatial
                            principal
                            couleurAccent={couleurs.or}
                            style={styles.panneauScoreGlobal}
                        >
                            <Text style={styles.libelleScoreGlobal}>
                                SCORE GLOBAL
                            </Text>

                            <Text style={styles.scoreGlobal}>
                                {donnees.score_global.toLocaleString(
                                    'fr-FR',
                                )}
                            </Text>

                            <Text style={styles.scoreMaximal}>
                                sur {donnees.score_maximal.toLocaleString(
                                'fr-FR',
                            )} points
                            </Text>

                            {donnees.trophee_platine && (
                                <View style={styles.recompense}>
                                    <Text style={styles.platine}>
                                        Trophée platine obtenu !
                                    </Text>
                                    <BoutonPrincipal
                                        variante="secondaire"
                                        libelle={tropheeVisible ? 'Masquer le trophée' : 'Voir mon trophée'}
                                        onPress={() => setTropheeVisible(visible => !visible)}
                                    />
                                    {/* Fermer le panneau retire aussi la scène 3D. */}
                                    {tropheeVisible && <TropheePlatine />}
                                </View>
                            )}
                        </PanneauSpatial>

                        <View style={styles.listeNiveaux}>
                            {donnees.progression.map((niveau) => (
                                <CarteNiveau
                                    key={niveau.theme_id}
                                    niveau={niveau}
                                    actif={
                                        niveauActif === niveau.numero_niveau
                                    }
                                    chargement={
                                        niveauEnCours === niveau.numero_niveau
                                    }
                                    desactive={niveauEnCours !== null}
                                    onJouer={() => jouerNiveau(niveau)}
                                />
                            ))}
                        </View>
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
