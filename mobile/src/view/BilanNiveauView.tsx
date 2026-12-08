import {Link} from 'expo-router';
import {ScrollView, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import BoutonPrincipal from '@/components/BoutonPrincipal';

import {styles} from './PartieView.styles';

type BilanNiveauViewProps = {
    niveauSuivant: number;
    totalQuestions: number;
    bonnesReponses: number;
    pointsGagnes: number;
    viesRestantes: number;
    erreur: string;
    chargement: boolean;
    libelleContinuer: string;
    onContinuer: () => void;
};

export default function BilanNiveauView({
                                            niveauSuivant,
                                            totalQuestions,
                                            bonnesReponses,
                                            pointsGagnes,
                                            viesRestantes,
                                            erreur,
                                            chargement,
                                            libelleContinuer,
                                            onContinuer,
                                        }: BilanNiveauViewProps) {
    const statistiques = [
        {
            valeur: `${bonnesReponses} / ${totalQuestions}`,
            libelle: 'Bonnes réponses',
            couleur: '#4ADE80',
        },
        {
            valeur: pointsGagnes.toLocaleString('fr-FR'),
            libelle: 'Points gagnés',
            couleur: '#E8B84A',
        },
        {
            valeur: String(viesRestantes),
            libelle: viesRestantes === 1 ? 'Vie restante' : 'Vies restantes',
            couleur: '#FB7185',
        },
    ];

    const estBoss = niveauSuivant === 6;

    return (
        <SafeAreaView style={styles.ecran}>
            <ScrollView contentContainerStyle={styles.bilanContenu}>
                <Link
                    href="/"
                    accessibilityLabel="Retour à l’accueil"
                    style={[styles.retour, {alignSelf: 'flex-end'}]}
                >
                    ‹
                </Link>

                <View style={styles.bilanEntete}>
                    <View style={styles.bilanMedaillon}>
                        <Text aria-hidden style={styles.bilanEtoile}>★</Text>
                    </View>

                    <Text accessibilityRole="header" style={styles.bilanTitre}>
                        Niveau réussi !
                    </Text>

                    <Text style={[styles.infoPartie, {textAlign: 'center'}]}>
                        {`Le niveau ${niveauSuivant} est maintenant déverrouillé.`}
                    </Text>
                </View>

                <View style={{flexDirection: 'row', gap: 10}}>
                    {statistiques.map(({valeur, libelle, couleur}) => (
                        <View key={libelle} style={styles.bilanStat}>
                            <Text style={[styles.bilanValeur, {color: couleur}]}>
                                {valeur}
                            </Text>
                            <Text style={styles.bilanLibelle}>{libelle}</Text>
                        </View>
                    ))}
                </View>

                <View style={styles.bilanTheme}>
                    <Text style={styles.infoPartie}>Prochain thème</Text>
                    <Text style={styles.bilanNomTheme}>
                        {estBoss ? 'Boss final' : `Niveau ${niveauSuivant}`}
                    </Text>
                    <Text style={styles.infoPartie}>
                        {estBoss
                            ? '20 nouvelles questions'
                            : '7 nouvelles questions · difficulté progressive'}
                    </Text>
                </View>

                {erreur !== '' && (
                    <Text accessibilityLiveRegion="polite" style={styles.infoPartie}>
                        {erreur}
                    </Text>
                )}

                <BoutonPrincipal
                    libelle={libelleContinuer}
                    desactive={chargement}
                    onPress={onContinuer}
                />

                <Link href="/" style={[styles.infoPartie, {textAlign: 'center'}]}>
                    Retourner à l’accueil
                </Link>
            </ScrollView>
        </SafeAreaView>
    );
}