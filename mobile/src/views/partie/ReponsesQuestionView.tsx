import {formaterNombre} from '@/utils/formatage';
import type {ReactNode} from 'react';
import {Pressable, Text, View} from 'react-native';

import BoutonPrincipal from '@/components/commun/BoutonPrincipal';
import PanneauSpatial from '@/components/commun/PanneauSpatial';

import type {CorrectionReponse} from '@/models/partie';

import {couleurs} from '@/theme/couleurs';

import {styles} from './ReponsesQuestionView.styles';

type ReponsesQuestionViewProps = {
    propositions: readonly string[];
    choix: string | null;
    correction: CorrectionReponse | null;
    envoi: boolean;
    erreur: string;
    onChoisir: (proposition: string) => void;
    onValider: () => void;
    children?: ReactNode;
    activationJoker: boolean;
};

export default function ReponsesQuestionView({
                                                 propositions,
                                                 choix,
                                                 correction,
                                                 envoi,
                                                 erreur,
                                                 onChoisir,
                                                 onValider,
                                                 children,
                                                 activationJoker,
                                             }: ReponsesQuestionViewProps) {
    const verrouillee =
        envoi || activationJoker || correction !== null;

    return (
        <View style={styles.conteneur}>
            <View
                style={styles.listeReponses}
                accessibilityRole="radiogroup"
                accessibilityLabel="Réponses proposées"
            >
                {propositions.map((proposition, index) => {
                    const lettre = String.fromCharCode(65 + index);

                    const selectionnee = choix === proposition;

                    const bonne =
                        correction !== null &&
                        proposition === correction.reponse_correcte;

                    const mauvaise =
                        correction !== null &&
                        selectionnee &&
                        !correction.est_correcte;

                    let couleurAccent: string =
                        couleurs.bordurePanneau;

                    if (bonne) {
                        couleurAccent = couleurs.vert;
                    } else if (mauvaise) {
                        couleurAccent = couleurs.rouge;
                    } else if (selectionnee) {
                        couleurAccent = couleurs.bleu;
                    }

                    return (
                        <Pressable
                            key={index}
                            accessibilityRole="radio"
                            accessibilityLabel={
                                `${lettre}. ${proposition}` +
                                (bonne ? '. Bonne réponse' : '') +
                                (mauvaise ? '. Réponse incorrecte' : '')
                            }
                            accessibilityState={{
                                checked: selectionnee,
                                disabled: verrouillee,
                            }}
                            disabled={verrouillee}
                            onPress={() => onChoisir(proposition)}
                            style={({pressed}) => [
                                pressed && styles.appuye,
                            ]}
                        >
                            <PanneauSpatial
                                couleurAccent={couleurAccent}
                                principal={
                                    selectionnee || bonne || mauvaise
                                }
                                style={styles.proposition}
                            >
                                <View style={styles.ligneReponse}>
                                    <View
                                        style={[
                                            styles.touche,
                                            {
                                                borderColor: couleurAccent,
                                            },
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.lettre,
                                                (selectionnee || bonne) && {
                                                    color: couleurAccent,
                                                },
                                            ]}
                                        >
                                            {lettre}
                                        </Text>
                                    </View>

                                    <Text style={styles.texteProposition}>
                                        {proposition}
                                    </Text>

                                    {bonne && (
                                        <Text style={styles.symboleCorrect}>
                                            ✓
                                        </Text>
                                    )}

                                    {mauvaise && (
                                        <Text style={styles.symboleIncorrect}>
                                            ✕
                                        </Text>
                                    )}
                                </View>
                            </PanneauSpatial>
                        </Pressable>
                    );
                })}
            </View>

            {!correction && children}

            {!correction && (
                <BoutonPrincipal
                    libelle={
                        envoi
                            ? 'Validation…'
                            : 'Valider la réponse'
                    }
                    desactive={
                        choix === null || envoi || activationJoker
                    }
                    chargement={envoi}
                    onPress={onValider}
                />
            )}

            {erreur !== '' && (
                <Text
                    accessibilityRole="alert"
                    accessibilityLiveRegion="polite"
                    style={styles.erreur}
                >
                    {erreur}
                </Text>
            )}

            {correction && (
                <PanneauSpatial
                    couleurAccent={
                        correction.est_correcte
                            ? couleurs.vert
                            : couleurs.rouge
                    }
                    style={styles.correction}
                >
                    <Text
                        accessibilityLiveRegion="polite"
                        style={[
                            styles.titreCorrection,
                            {
                                color: correction.est_correcte
                                    ? couleurs.vert
                                    : couleurs.rouge,
                            },
                        ]}
                    >
                        {correction.est_correcte
                            ? 'BONNE RÉPONSE'
                            : 'MAUVAISE RÉPONSE'}
                    </Text>

                    {!correction.est_correcte && (
                        <Text style={styles.texteCorrection}>
                            La bonne réponse était :{' '}
                            {correction.reponse_correcte}
                        </Text>
                    )}

                    <Text
                        style={[
                            styles.resultatCorrection,
                            {
                                color: correction.est_correcte
                                    ? couleurs.or
                                    : couleurs.rouge,
                            },
                        ]}
                    >
                        {correction.est_correcte
                            ? `+ ${formaterNombre(correction.points_gagnes)} points`
                            : '−1 vie'}
                    </Text>
                </PanneauSpatial>
            )}
        </View>
    );
}
