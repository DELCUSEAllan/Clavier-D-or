import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BoutonPrincipal from '@/components/BoutonPrincipal';
import CarteNiveau from '@/components/CarteNiveau';
import LogoClavierOr from '@/components/LogoClavierOr';

import { useProgression } from '@/hooks/useProgression';
import { couleurs } from '@/theme/couleurs';
import { styles } from './ProgressionView.styles';

export default function ProgressionView() {
    const {
        donnees,
        niveauActif,
        chargement,
        niveauEnCours,
        erreur,
        jouerNiveau,
        reessayer,
    } = useProgression();

    return (
        <SafeAreaView style={styles.ecran} edges={['top', 'left', 'right']}>
            <ScrollView
                contentContainerStyle={styles.contenu}
                showsVerticalScrollIndicator={false}
            >
                <LogoClavierOr />

                <Text accessibilityRole="header" style={styles.titre}>
                    Progression
                </Text>

                {chargement && (
                    <ActivityIndicator
                        size="large"
                        color={couleurs.or}
                        style={{ marginTop: 32 }}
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
                        <Text style={styles.scoreGlobal}>
                            Score global :{' '}
                            {donnees.score_global.toLocaleString('fr-FR')}
                            {' / '}
                            {donnees.score_maximal.toLocaleString('fr-FR')}
                        </Text>

                        <View style={styles.listeNiveaux}>
                            {donnees.progression.map((niveau) => (
                                <CarteNiveau
                                    key={niveau.theme_id}
                                    niveau={niveau}
                                    actif={niveauActif === niveau.numero_niveau}
                                    chargement={
                                        niveauEnCours === niveau.numero_niveau
                                    }
                                    desactive={niveauEnCours !== null}
                                    onJouer={() => jouerNiveau(niveau)}
                                />
                            ))}
                        </View>

                        {donnees.trophee_platine && (
                            <Text style={styles.platine}>
                                ★ Trophée Platine obtenu !
                            </Text>
                        )}
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}