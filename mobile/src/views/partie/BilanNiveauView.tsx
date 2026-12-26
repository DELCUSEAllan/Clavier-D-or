import {formaterNombre, formaterNiveau} from '@/utils/formatage';
import {router} from 'expo-router';
import {Image, ScrollView, Text, useWindowDimensions, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useMusiquePlatine} from '@/components/multimedia/Musique';
import TropheePlatine from '@/components/platine/TropheePlatine';
import BoutonPrincipal from '@/components/commun/BoutonPrincipal';
import PanneauSpatial from '@/components/commun/PanneauSpatial';
import type {CorrectionReponse} from '@/models/partie';
import {couleurs} from '@/theme/couleurs';
import {styles} from './BilanNiveauView.styles';

type Props = {
    niveau: number;
    totalQuestions: number;
    correction: CorrectionReponse;
    erreur: string;
    chargement: boolean;
    libelleContinuer: string;
    onContinuer: () => void;
};

function presentation(resultat: CorrectionReponse, total: number) {
    if (resultat.statut_partie === 'perdue') {
        return {
            titre: resultat.est_rejeu ? 'Rejeu échoué' : 'Mission échouée',
            couleur: couleurs.rouge,
            image: require('@/assets/images/bilans/defaite.png'),
        };
    }

    if (resultat.statut_partie === 'gagnee') {
        return {
            titre: 'Boss vaincu !',
            couleur: couleurs.bleu,
            image: require('@/assets/images/bilans/victoire.png'),
        };
    }

    if (resultat.bonnes_reponses_niveau === total) {
        return {
            titre: resultat.est_rejeu ? 'Rejeu parfait' : 'Niveau parfait',
            couleur: couleurs.or,
            image: require('@/assets/images/bilans/parfait.png'),
        };
    }

    return {
        titre: resultat.est_rejeu ? 'Rejeu réussi' : 'Niveau réussi',
        couleur: couleurs.vert,
        image: require('@/assets/images/bilans/reussite.png'),
    };
}

export default function BilanNiveauView({
                                            niveau,
                                            totalQuestions,
                                            correction,
                                            erreur,
                                            chargement,
                                            libelleContinuer,
                                            onContinuer,
                                        }: Props) {
    // La célébration est réservée au bilan qui débloque le trophée.
    useMusiquePlatine(correction.trophee_platine_debloque);

    const {titre, couleur, image} = presentation(correction, totalQuestions);
    const continuer = correction.statut_partie === 'niveau_reussi' && !correction.est_rejeu;
    const statistiques = [
        ['Bonnes réponses', `${correction.bonnes_reponses_niveau} / ${totalQuestions}`],
        ['Vies restantes', String(correction.vies_restantes)],
        ['Score global', formaterNombre(correction.score_global)],
    ];

    const {width} = useWindowDimensions();

    const tailleIllustration = Math.min(190, width * 0.45);

    return (
        <SafeAreaView style={styles.ecran}>
            <ScrollView contentContainerStyle={styles.contenu}>
                <View style={styles.entete}>
                    <Text style={[styles.libelle, {color: couleur}]}>
                        {correction.est_rejeu ? 'REJEU' : 'MISSION'} · NIVEAU {formaterNiveau(niveau)}
                    </Text>
                    {/* Le trophée remplace l'insigne uniquement lors du déblocage. */}
                    {correction.trophee_platine_debloque ? (
                        <TropheePlatine />
                    ) : (
                        <Image
                            source={image}
                            resizeMode="contain"
                            accessible={false}
                            style={[
                                styles.image,
                                {
                                    width: tailleIllustration,
                                    height: tailleIllustration,
                                },
                            ]}
                        />
                    )}
                    <Text
                        accessibilityRole="header"
                        style={styles.titre}>
                        {titre}
                    </Text>
                    {correction.trophee_platine_debloque && (
                        <Text style={styles.platine}>Trophée platine débloqué !</Text>
                    )}
                </View>

                <PanneauSpatial
                    couleurAccent={couleur}
                    style={styles.panneau}
                >
                    <Text
                        style={styles.libelle}
                    >SCORE DU NIVEAU
                    </Text>
                    <Text
                        style={[styles.score, {color: couleur}]}
                    >
                        {formaterNombre(correction.score_niveau)}
                    </Text>
                    {statistiques.map(([nom, valeur]) => (
                        <View key={nom} style={styles.ligne}>
                            <Text style={styles.texte}>{nom}</Text>
                            <Text style={styles.valeur}>{valeur}</Text>
                        </View>
                    ))}
                </PanneauSpatial>

                {continuer && (
                    <Text style={styles.suite}>
                        {niveau === 5 ? 'Prochaine mission : boss final · 20 questions' : 'Niveau suivant débloqué'}
                    </Text>
                )}
                {!!erreur && <Text accessibilityRole="alert" style={styles.erreur}>{erreur}</Text>}
                <BoutonPrincipal
                    libelle={continuer ? libelleContinuer : 'Voir ma progression'}
                    desactive={chargement}
                    onPress={continuer ? onContinuer : () => router.replace('/progression')}
                />
                <BoutonPrincipal
                    variante="secondaire"
                    libelle="Retour à l’accueil"
                    desactive={chargement}
                    onPress={() => router.replace('/')}
                />
            </ScrollView>
        </SafeAreaView>
    );
}
