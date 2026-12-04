import {Link, useLocalSearchParams} from 'expo-router';
import {useEffect, useState} from 'react';
import {Pressable, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import BoutonPrincipal from '@/components/BoutonPrincipal';
import {useSession} from '@/context/SessionContext';
import {type CorrectionReponse, recupererQuestionSuivante,repondreQuestion,type ReponseQuestionSuivante,} from '@/services/partieService';
import {styles} from '@/view/PartieView.styles';

export default function EcranPartie() {
    const {id} = useLocalSearchParams<{ id: string }>();
    const partieId = Number(id);
    const idValide = /^\d+$/.test(id ?? '') && Number.isSafeInteger(partieId) && partieId > 0;

    const {session} = useSession();
    const jeton = session?.authentification.jeton_acces;

    const [lecture, setLecture] = useState<{
        partieId: number;
        jeton: string;
        resultat: ReponseQuestionSuivante | { erreur: string };
    } | null>(null);
    const [choix, setChoix] = useState<string | null>(null);
    const [correction, setCorrection] = useState<CorrectionReponse | null>(null);
    const [envoi, setEnvoi] = useState(false);
    const [erreurEnvoi, setErreurEnvoi] = useState('');

    const resultat =
        lecture?.partieId === partieId && lecture.jeton === jeton
            ? lecture.resultat
            : null;

    useEffect(() => {
        if (!jeton || !idValide) return;

        let actif = true;

        recupererQuestionSuivante(jeton, partieId).then((resultat) => {
                if (actif) setLecture({partieId, jeton, resultat});
            })
            .catch((erreur: unknown) => {
                if (!actif) return;

                setLecture({
                    partieId,
                    jeton,
                    resultat: {
                        erreur:
                            erreur instanceof Error
                                ? erreur.message
                                : 'Impossible de charger la question.',
                    },
                });
            });

        return () => {
            actif = false;
        };
    }, [idValide, jeton, partieId]);

    async function validerReponse() {
        if (!jeton || !idValide || choix === null ||envoi ||correction || !resultat || 'erreur' in resultat || resultat.terminee) {
            return;
        }

        setEnvoi(true);
        setErreurEnvoi('');

        try {
            const correctionRecue = await repondreQuestion(
                jeton,
                partieId,
                resultat.question.question_posee_id,
                choix,
            );
            setCorrection(correctionRecue);
        } catch (erreur) {
            setErreurEnvoi(
                erreur instanceof Error ? erreur.message : 'La validation a échoué.',
            );
        } finally {
            setEnvoi(false);
        }
    }

    return (
        <SafeAreaView style={styles.ecran}>
            <View style={styles.entete}>
                <View style={styles.enteteTexte}>
                    <Text accessibilityRole="header" style={styles.titre}>
                        Partie
                    </Text>

                    {resultat && !('erreur' in resultat) && !resultat.terminee && (
                        <Text style={styles.infoPartie}>
                            Question {resultat.question.ordre}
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

            {!idValide ? (
                <Text style={styles.infoPartie}>Partie invalide.</Text>
            ) : !jeton ? (
                <Text style={styles.infoPartie}>Connecte-toi pour jouer.</Text>
            ) : !resultat ? (
                <Text style={styles.infoPartie}>Chargement de la question…</Text>
            ) : 'erreur' in resultat ? (
                <Text style={styles.infoPartie}>{resultat.erreur}</Text>
            ) : resultat.terminee ? (
                <Text style={styles.infoPartie}>{resultat.message}</Text>
            ) : (
                <View style={styles.contenu}>
                    <View style={styles.carteQuestion}>
                        <Text style={styles.badge}>
                            {resultat.question.type_question === 'VF'
                                ? 'Vrai / Faux'
                                : resultat.question.type_question || 'Question'}
                        </Text>
                        <Text style={styles.enonce}>
                            {resultat.question.intitule?.trim() || 'Énoncé indisponible.'}
                        </Text>
                    </View>

                    {resultat.question.propositions.map((proposition, index) => {
                        const selectionnee = choix === proposition;
                        const bonne =
                            correction !== null &&
                            proposition === correction.reponse_correcte;
                        const mauvaise =
                            correction !== null &&
                            selectionnee &&
                            !correction.est_correcte;
                        const verrouillee = envoi || correction !== null;

                        return (
                            <Pressable
                                key={index}
                                accessibilityRole="button"
                                accessibilityState={{
                                    selected: selectionnee,
                                    disabled: verrouillee,
                                }}
                                disabled={verrouillee}
                                onPress={() => setChoix(proposition)}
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

                    {!correction && (
                        <BoutonPrincipal
                            libelle={envoi ? 'Validation…' : 'Valider la réponse'}
                            desactive={choix === null || envoi}
                            onPress={validerReponse}
                        />
                    )}

                    {erreurEnvoi !== '' && (
                        <Text accessibilityLiveRegion="polite" style={styles.infoPartie}>
                            {erreurEnvoi}
                        </Text>
                    )}

                    {correction && (
                        <View style={[styles.proposition, styles.encadreCorrection]}>
                            <Text
                                accessibilityLiveRegion="polite"
                                style={styles.texteProposition}
                            >
                                {correction.est_correcte
                                    ? `Bonne réponse ! +${correction.points_gagnes} points`
                                    : `Bonne réponse : ${correction.reponse_correcte}`}
                            </Text>
                        </View>
                    )}
                </View>
            )}
        </SafeAreaView>
    );
}