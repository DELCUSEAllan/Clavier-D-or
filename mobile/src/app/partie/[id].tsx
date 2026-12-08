import {Link, useLocalSearchParams} from 'expo-router';
import {useEffect, useState} from 'react';
import {Pressable, ScrollView, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import BoutonPrincipal from '@/components/BoutonPrincipal';
import {useSession} from '@/context/SessionContext';
import {
    continuerPartie,
    type CorrectionReponse,
    recupererQuestionSuivante,
    repondreQuestion,
    type ReponseQuestionSuivante,
} from '@/services/partieService';
import {styles} from '@/view/PartieView.styles';

export default function EcranPartie() {
    const {id} = useLocalSearchParams<{ id: string }>();
    const partieId = Number(id);
    const idValide =
        /^\d+$/.test(id ?? '') && Number.isSafeInteger(partieId) && partieId > 0;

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
    const [voirBilan, setVoirBilan] = useState(false);
    const [niveauSuivantDemarre, setNiveauSuivantDemarre] = useState(false);

    const resultat =
        lecture?.partieId === partieId && lecture.jeton === jeton
            ? lecture.resultat
            : null;

    const questionEnCours =
        resultat && !('erreur' in resultat) && !resultat.terminee ? resultat : null;

    const niveauActuel = questionEnCours?.niveau_actuel ?? 1;
    const totalQuestions = niveauActuel === 6 ? 20 : 7;
    const numeroQuestion = questionEnCours
        ? questionEnCours.question.ordre - (niveauActuel - 1) * 7
        : 0;

    const viesRestantes = questionEnCours
        ? correction?.vies_restantes ?? questionEnCours.vies_restantes
        : null;

    const peutAvancer =
        correction !== null &&
        !correction.niveau_termine &&
        correction.statut_partie === 'en_cours';

    useEffect(() => {
        if (!jeton || !idValide) return;

        let actif = true;

        recupererQuestionSuivante(jeton, partieId)
            .then((resultat) => {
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
        if (!jeton || !idValide || choix === null || envoi || correction || !questionEnCours) {
            return;
        }

        setEnvoi(true);
        setErreurEnvoi('');

        try {
            const correctionRecue = await repondreQuestion(
                jeton,
                partieId,
                questionEnCours.question.question_posee_id,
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

    async function lancerNiveauSuivant() {
        if (!jeton || !idValide || chargeQuestion || correction?.statut_partie !== 'niveau_reussi') {
            return;
        }

        setChargeQuestion(true);
        setErreurEnvoi('');

        try {
            if (!niveauSuivantDemarre) {
                await continuerPartie(jeton, partieId);
                setNiveauSuivantDemarre(true);
            }

            const suivante = await recupererQuestionSuivante(jeton, partieId);
            setLecture({partieId, jeton, resultat: suivante});
            setChoix(null);
            setCorrection(null);
            setVoirBilan(false);
            setNiveauSuivantDemarre(false);
        } catch (erreur) {
            setErreurEnvoi(
                erreur instanceof Error
                    ? erreur.message
                    : 'Impossible de charger le niveau suivant.',
            );
        } finally {
            setChargeQuestion(false);
        }
    }

    if (voirBilan && correction?.statut_partie === 'niveau_reussi' && questionEnCours) {
        const niveauSuivant = niveauActuel + 1;
        const statistiques = [
            {
                valeur: `${correction.bonnes_reponses_niveau} / ${totalQuestions}`,
                libelle: 'Bonnes réponses',
                couleur: '#4ADE80',
            },
            {
                valeur: (correction.bonnes_reponses_niveau * 1000).toLocaleString('fr-FR'),
                libelle: 'Points gagnés',
                couleur: '#E8B84A',
            },
            {
                valeur: String(correction.vies_restantes),
                libelle: correction.vies_restantes === 1 ? 'Vie restante' : 'Vies restantes',
                couleur: '#FB7185',
            },
        ];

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
                            {niveauSuivant === 6 ? 'Boss final' : `Niveau ${niveauSuivant}`}
                        </Text>
                        <Text style={styles.infoPartie}>
                            {niveauSuivant === 6
                                ? '20 nouvelles questions'
                                : '7 nouvelles questions · difficulté progressive'}
                        </Text>
                    </View>

                    {erreurEnvoi !== '' && (
                        <Text accessibilityLiveRegion="polite" style={styles.infoPartie}>
                            {erreurEnvoi}
                        </Text>
                    )}

                    <BoutonPrincipal
                        libelle={
                            chargeQuestion
                                ? 'Chargement…'
                                : niveauSuivantDemarre
                                    ? 'Réessayer de charger la question'
                                    : `Continuer vers le niveau ${niveauSuivant}`
                        }
                        desactive={chargeQuestion}
                        onPress={lancerNiveauSuivant}
                    />

                    <Link href="/" style={[styles.infoPartie, {textAlign: 'center'}]}>
                        Retourner à l’accueil
                    </Link>
                </ScrollView>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.ecran}>
            <View style={styles.entete}>
                <View style={styles.enteteTexte}>
                    <Text accessibilityRole="header" style={styles.titre}>
                        Partie
                    </Text>

                    {questionEnCours && (
                        <Text style={styles.infoPartie}>
                            {`Question ${numeroQuestion} / ${totalQuestions}`}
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

            {questionEnCours && (
                <>
                    <View style={styles.barreProgression}>
                        <View
                            style={[
                                styles.barreProgressionRemplie,
                                {
                                    width: `${Math.min(100, (numeroQuestion / totalQuestions) * 100)}%` as const,
                                },
                            ]}
                        />
                    </View>

                    <View style={styles.statistiques}>
                        {viesRestantes !== null && (
                            <Text style={[styles.infoPartie, styles.viePerdue]}>
                                {`♥ ${viesRestantes} ${viesRestantes === 1 ? 'vie' : 'vies'}`}
                            </Text>
                        )}

                        <Text style={[styles.infoPartie, {color: '#E8B84A'}]}>
                            {`Score : ${(correction?.score_total ?? questionEnCours.score_total).toLocaleString('fr-FR')}`}
                        </Text>

                        <Text style={[styles.infoPartie, {color: '#E8B84A'}]}>
                            {`◆ ${questionEnCours.jokers_restants} ${questionEnCours.jokers_restants === 1 ? 'joker' : 'jokers'}`}
                        </Text>
                    </View>
                </>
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
                            correction !== null && proposition === correction.reponse_correcte;
                        const mauvaise =
                            correction !== null && selectionnee && !correction.est_correcte;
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
                        correction.statut_partie === 'niveau_reussi' ? (
                            <BoutonPrincipal
                                libelle="Voir le résultat"
                                onPress={() => setVoirBilan(true)}
                            />
                        ) : (
                            <Text style={styles.infoPartie}>Partie terminée.</Text>
                        )
                    )}
                </View>
            )}
        </SafeAreaView>
    );
}