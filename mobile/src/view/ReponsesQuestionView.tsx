import {Pressable, Text, View} from 'react-native';

import BoutonPrincipal from '@/components/BoutonPrincipal';
import type {CorrectionReponse} from '@/services/partieService';
import type {ReactNode} from 'react';

import {styles} from './PartieView.styles';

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

    const verrouillee = envoi || activationJoker || correction !== null;

    return (
        <>
            {propositions.map((proposition, index) => {
                const selectionnee = choix === proposition;
                const bonne = correction !== null && proposition === correction.reponse_correcte;
                const mauvaise = correction !== null && selectionnee && !correction.est_correcte;

                return (
                    <Pressable
                        key={index}
                        accessibilityRole="button"
                        accessibilityState={{ selected: selectionnee, disabled: verrouillee }}
                        disabled={verrouillee}
                        onPress={() => onChoisir(proposition)}
                        style={[
                            styles.proposition,
                            selectionnee && !correction && styles.propositionSelectionnee,
                            bonne && styles.propositionCorrecte,
                            mauvaise && styles.propositionIncorrecte,
                        ]}
                    >
                        <Text style={styles.lettre}>
                            {String.fromCharCode(65 + index)}
                        </Text>
                        <Text style={styles.texteProposition}>{proposition}</Text>

                        {mauvaise ? (
                            <Text
                                accessibilityLabel="Réponse incorrecte"
                                style={styles.texteProposition}
                            >
                                ✕
                            </Text>
                        ) : bonne ? (
                            <Text
                                accessibilityLabel="Bonne réponse"
                                style={styles.texteProposition}
                            >
                                ✓
                            </Text>
                        ) : null}
                    </Pressable>
                );
            })}

            {!correction && children}

            {!correction && (
                <BoutonPrincipal
                    libelle={envoi ? 'Validation…' : 'Valider la réponse'}
                    desactive={choix === null || envoi || activationJoker}
                    onPress={onValider}
                />
            )}

            {erreur !== '' && (
                <Text accessibilityLiveRegion="polite" style={styles.infoPartie}>
                    {erreur}
                </Text>
            )}

            {correction && (
                <View
                    style={[
                        styles.proposition,
                        styles.resumeCorrection,
                        correction.est_correcte
                            ? styles.propositionCorrecte
                            : styles.encadreCorrection,
                    ]}
                >
                    <Text
                        accessibilityLiveRegion="polite"
                        style={[
                            styles.titreCorrection,
                            correction.est_correcte && styles.titreCorrectionReussie,
                        ]}
                    >
                        {`La bonne réponse était : ${correction.reponse_correcte}`}
                    </Text>

                    {correction.est_correcte ? (
                        <Text style={styles.infoPartie}>
                            {`+ ${correction.points_gagnes.toLocaleString('fr-FR')} points`}
                        </Text>
                    ) : (
                        <Text
                            style={[styles.infoPartie, styles.viePerdue]}
                            accessibilityLabel="Une vie perdue"
                        >
                            −1 vie ♥
                        </Text>
                    )}
                </View>
            )}
        </>
    );
}