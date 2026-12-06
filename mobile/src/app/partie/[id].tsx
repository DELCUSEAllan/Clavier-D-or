import {Link, useLocalSearchParams} from 'expo-router';
import {useEffect, useState} from 'react';
import {Pressable, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import BoutonPrincipal from '@/components/BoutonPrincipal';
import {useSession} from '@/context/SessionContext';
import {
    type CorrectionReponse,
    recupererQuestionSuivante,
    repondreQuestion,
    type ReponseQuestionSuivante,
} from '@/services/partieService';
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
    const [chargeQuestion, setChargeQuestion] = useState(false);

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

    const peutAvancer =
        correction !== null &&
        !correction.niveau_termine &&
        correction.statut_partie === 'en_cours';

    async function passerQuestionSuivante() {
        if (!jeton || !idValide || !peutAvancer || chargeQuestion) return;

        setChargeQuestion(true);
        setErreurEnvoi('');

        try {
            const suivante = await recupererQuestionSuivante(jeton, partieId);

            setLecture({ partieId, jeton, resultat: suivante });
            setChoix(null);
            setCorrection(null);
        } catch (erreur) {
            setErreurEnvoi(
                erreur instanceof Error
                    ? erreur.message
                    : 'Impossible de charger la question suivante.',
            );
        } finally {
            setChargeQuestion(false);
        }
    }

    const viesRestantes =
        resultat && !('erreur' in resultat) && !resultat.terminee
            ? (correction?.vies_restantes ?? resultat.vies_restantes)
            : null;

    return (
        <SafeAreaView style={styles.ecran}>
            <View style={styles.entete}>
                <View style={styles.enteteTexte}>
                    <Text accessibilityRole="header" style={styles.titre}>
                        Partie
                    </Text>

                    {resultat && !('erreur' in resultat) && !resultat.terminee && (
                        <Text style={styles.infoPartie}>
                            {`Question ${resultat.question.ordre} / ${resultat.niveau_actuel === 6 ? 20 : 7}`}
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

            {resultat && !('erreur' in resultat) && !resultat.terminee && (
                <View style={styles.barreProgression}>
                    <View
                        style={[
                            styles.barreProgressionRemplie,
                            {
                                width: `${Math.min(
                                    100,
                                    (resultat.question.ordre /
                                        (resultat.niveau_actuel === 6 ? 20 : 7)) * 100,
                                )}%` as const,
                            },
                        ]}
                    />
                </View>
            )}

            {resultat && !('erreur' in resultat) && !resultat.terminee && (
                <View style={styles.statistiques}>
                    {viesRestantes !== null && (
                        <Text style={[styles.infoPartie, styles.viePerdue]}>
                            {`♥ ${viesRestantes} ${viesRestantes === 1 ? 'vie' : 'vies'}`}
                        </Text>
                    )}
                    <Text style={[styles.infoPartie, { color: '#E8B84A' }]}>
                        {`Score : ${(correction?.score_total ?? resultat.score_total).toLocaleString('fr-FR')}`}
                    </Text>

                    <Text style={[styles.infoPartie, {color: '#E8B84A'}]}>
                        {`◆ ${resultat.jokers_restants} ${resultat.jokers_restants === 1 ? 'joker' : 'jokers'}`}
                    </Text>
                </View>
            )}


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

                    {peutAvancer && (
                        <BoutonPrincipal
                            libelle={chargeQuestion ? 'Chargement…' : 'Question suivante'}
                            desactive={chargeQuestion}
                            onPress={passerQuestionSuivante}
                        />
                    )}

                    {correction && !peutAvancer && (
                        <Text style={styles.infoPartie}>
                            {correction.niveau_termine
                                ? 'Niveau terminé. Retourne à l’accueil pour la suite.'
                                : 'Cette partie n’est plus en cours.'}
                        </Text>
                    )}
                </View>
            )}
        </SafeAreaView>
    );
};
