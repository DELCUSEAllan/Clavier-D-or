import { Link } from 'expo-router';
import { Text, View } from 'react-native';

import { styles } from '@/view/PartieView.styles';

type Props = {
    afficherStatistiques: boolean;
    numeroQuestion: number;
    totalQuestions: number;
    viesRestantes: number;
    score: number;
    jokersRestants: number;
    niveauActuel: number;
    theme: string | null;
};

export default function EntetePartie({
                                         afficherStatistiques,
                                         numeroQuestion,
                                         totalQuestions,
                                         viesRestantes,
                                         score,
                                         jokersRestants,
                                         niveauActuel,
                                         theme,
                                     }: Props) {
    const progression = totalQuestions > 0
        ? Math.max(0, Math.min(100, (numeroQuestion / totalQuestions) * 100))
        : 0;

    return (
        <>
            <View style={styles.entete}>
                <View style={styles.enteteTexte}>
                    <Text accessibilityRole="header" style={styles.titre}>
                        {afficherStatistiques
                            ? `Niveau ${niveauActuel}${theme ? ` · ${theme}` : ''}`
                            : 'Partie'}
                    </Text>

                    {afficherStatistiques && (
                        <Text style={styles.infoPartie}>
                            Question {numeroQuestion} / {totalQuestions}
                        </Text>
                    )}
                </View>

                <Link
                    href="/"
                    style={styles.retour}
                    accessibilityLabel="Retour à l’accueil"
                    onPress={(event) => {
                        if (
                            typeof HTMLElement !== 'undefined' &&
                            event.currentTarget instanceof HTMLElement
                        ) {
                            event.currentTarget.blur();
                        }
                    }}
                >
                    ‹
                </Link>
            </View>

            {afficherStatistiques && (
                <>
                    <View style={styles.barreProgression}>
                        <View
                            style={[
                                styles.barreProgressionRemplie,
                                { width: `${progression}%` as const },
                            ]}
                        />
                    </View>

                    <View style={styles.statistiques}>
                        <Text style={[styles.infoPartie, styles.viePerdue]}>
                            ♥ {viesRestantes} {viesRestantes === 1 ? 'vie' : 'vies'}
                        </Text>

                        <Text style={[styles.infoPartie, { color: '#E8B84A' }]}>
                            Score : {score.toLocaleString('fr-FR')}
                        </Text>

                        <Text style={[styles.infoPartie, { color: '#E8B84A' }]}>
                            ◆ {jokersRestants} {jokersRestants === 1 ? 'joker' : 'jokers'}
                        </Text>
                    </View>
                </>
            )}
        </>
    );
}