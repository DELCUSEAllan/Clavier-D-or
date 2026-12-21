import {Link} from 'expo-router';
import {Image, Text, View} from 'react-native';

import TrajectoireVaisseau from '@/components/TrajectoireVaisseau';

import type {RoleJoueur} from '@/services/partieService';

import {couleurs} from '@/theme/couleurs';

import {styles} from './EntetePartie.styles';

type EntetePartieProps = {
    afficherStatistiques: boolean;
    numeroQuestion: number;
    totalQuestions: number;
    viesRestantes: number;
    score: number;
    jokersRestants: number;
    niveauActuel: number;
    theme: string | null;
    role: RoleJoueur | null;
};

const imagesRoles = {
    front: require('../../assets/images/roles/front.png'),
    back: require('../../assets/images/roles/back.png'),
    mobile: require('../../assets/images/roles/mobile.png'),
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
                                         role,
                                     }: EntetePartieProps) {
    const progression = totalQuestions > 0
        ? (numeroQuestion / totalQuestions) * 100
        : 0;

    return (
        <View style={styles.conteneur}>
            <View style={styles.entete}>
                <Link
                    href="/"
                    accessibilityLabel="Retour à l’accueil"
                    style={styles.retour}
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

                <View style={styles.informations}>
                    <Text style={styles.niveau}>
                        {afficherStatistiques
                            ? `NIVEAU ${String(niveauActuel).padStart(2, '0')}`
                            : 'MISSION'}
                    </Text>

                    <Text
                        accessibilityRole="header"
                        style={styles.titre}
                    >
                        {theme ?? 'Partie en cours'}
                    </Text>
                </View>
            </View>

            {afficherStatistiques && (
                <>
                    <View style={styles.progression}>
                        <Text style={styles.numeroQuestion}>
                            QUESTION {numeroQuestion} / {totalQuestions}
                        </Text>

                        <TrajectoireVaisseau
                            progression={progression}
                            couleur={couleurs.bleu}
                            libelleAccessibilite={
                                `Question ${numeroQuestion} sur ${totalQuestions}`
                            }
                        />
                    </View>

                    <View style={styles.statistiques}>
                        <View
                            accessible
                            accessibilityLabel={
                                `${viesRestantes} vies restantes`
                            }
                            style={styles.statistique}
                        >
                            <Image
                                source={require('../../assets/images/partie/vie.png')}
                                style={styles.icone}
                                resizeMode="contain"
                                accessible={false}
                            />

                            <Text style={styles.vies}>
                                {viesRestantes}
                            </Text>
                        </View>

                        <View style={styles.separateur}/>

                        <View
                            accessible
                            accessibilityLabel={
                                `Score : ${score} points`
                            }
                            style={styles.statistiqueScore}
                        >
                            <Image
                                source={require('../../assets/images/partie/score.png')}
                                style={styles.icone}
                                resizeMode="contain"
                                accessible={false}
                            />

                            <Text style={styles.score}>
                                {score.toLocaleString('fr-FR')}
                            </Text>
                        </View>

                        <View style={styles.separateur}/>

                        <View
                            accessible
                            accessibilityLabel={
                                `${jokersRestants} jokers restants`
                            }
                            style={styles.statistique}
                        >
                            {role && (
                                <Image
                                    source={imagesRoles[role]}
                                    resizeMode="contain"
                                    accessible={false}
                                    style={[
                                        styles.iconeRole,
                                        jokersRestants === 0 &&
                                        styles.iconeDesactivee,
                                    ]}
                                />
                            )}

                            <Text
                                style={[
                                    styles.jokers,
                                    jokersRestants === 0 &&
                                    styles.jokerEpuise,
                                ]}
                            >
                                {jokersRestants}
                            </Text>
                        </View>
                    </View>
                </>
            )}
        </View>
    );
}