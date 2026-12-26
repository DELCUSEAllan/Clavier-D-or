import {useEffect, useState} from 'react';

import type {RequeteAuthentifiee} from '@/services/apiService';
import type {CorrectionReponse, ReponseQuestionSuivante,} from '@/services/partieService';
import {continuerPartie, recupererQuestionSuivante, repondreQuestion, utiliserJoker,} from '@/services/partieService';

type LectureQuestion = ReponseQuestionSuivante | { erreur: string };

export function usePartieController(
    partieId: number,
    requete: RequeteAuthentifiee | null,
) {
    const [resultat, setResultat] = useState<LectureQuestion | null>(null);
    const [choix, setChoix] = useState<string | null>(null);
    const [correction, setCorrection] = useState<CorrectionReponse | null>(null);
    const [envoi, setEnvoi] = useState(false);
    const [erreurEnvoi, setErreurEnvoi] = useState('');
    const [chargeQuestion, setChargeQuestion] = useState(false);
    const [voirBilan, setVoirBilan] = useState(false);
    const [niveauSuivantDemarre, setNiveauSuivantDemarre] = useState(false);
    const [activationJoker, setActivationJoker] = useState(false);

    const idValide = Number.isSafeInteger(partieId) && partieId > 0;

    const questionEnCours =
        resultat && !('erreur' in resultat) && !resultat.terminee
            ? resultat
            : null;

    const niveauActuel = questionEnCours?.niveau_actuel ?? 1;

    const totalQuestions = niveauActuel === 6 ? 20 : 7;

    const numeroQuestion = questionEnCours?.numero_question ?? 0;

    const viesRestantes =
        correction?.vies_restantes ??
        questionEnCours?.vies_restantes ??
        0;

    const score =
        correction?.score_total ??
        questionEnCours?.score_total ??
        0;

    const jokersRestants = questionEnCours?.jokers_restants ?? 0;

    const peutAvancer =
        correction !== null &&
        !correction.niveau_termine &&
        correction.statut_partie === 'en_cours';

    useEffect(() => {
        if (!requete || !idValide) return;

        let actif = true;

        recupererQuestionSuivante(requete, partieId)
            .then((donnees) => {
                if (actif) setResultat(donnees);
            })
            .catch((erreur: unknown) => {
                if (!actif) return;

                setResultat({
                    erreur: erreur instanceof Error
                        ? erreur.message
                        : 'Impossible de charger la question.',
                });
            });

        return () => {
            actif = false;
        };
    }, [requete, partieId, idValide]);

    async function validerReponse() {
        if (
            !requete ||
            !idValide ||
            !questionEnCours ||
            choix === null ||
            envoi ||
            activationJoker ||
            correction
        ) {
            return;
        }

        setEnvoi(true);
        setErreurEnvoi('');

        try {
            const correctionRecue = await repondreQuestion(
                requete,
                partieId,
                questionEnCours.question.question_posee_id,
                choix,
            );

            if (correctionRecue.rattrapage_autorise) {
                setResultat({
                    ...questionEnCours,
                    joker: {
                        ...questionEnCours.joker,
                        protection_active: false,
                        rattrapage_utilise: true,
                    },
                });

                setChoix(null);
                return;
            }

            setCorrection(correctionRecue);
        } catch (erreur) {
            setErreurEnvoi(
                erreur instanceof Error
                    ? erreur.message
                    : 'La validation a échoué.',
            );
        } finally {
            setEnvoi(false);
        }
    }

    async function activerJoker() {
        if (
            !requete ||
            !idValide ||
            !questionEnCours ||
            questionEnCours.joker.utilise ||
            jokersRestants <= 0 ||
            activationJoker ||
            envoi ||
            correction
        ) {
            return;
        }

        setActivationJoker(true);
        setErreurEnvoi('');

        try {
            const resultatJoker = await utiliserJoker(
                requete,
                partieId,
                questionEnCours.question.question_posee_id,
            );

            if (resultatJoker.question) {
                setResultat({
                    ...questionEnCours,
                    jokers_restants: resultatJoker.jokers_restants,
                    question: resultatJoker.question,
                    joker: {
                        utilise: false,
                        premiere_lettre: null,
                        protection_active: false,
                        rattrapage_utilise: false,
                    },
                });

                setChoix(null);
                return;
            }

            setResultat({
                ...questionEnCours,
                jokers_restants: resultatJoker.jokers_restants,
                joker: {
                    utilise: true,
                    premiere_lettre: resultatJoker.premiere_lettre ?? null,
                    protection_active: resultatJoker.protection_active ?? false,
                    rattrapage_utilise: false,
                },
            });
        } catch (erreur) {
            setErreurEnvoi(
                erreur instanceof Error
                    ? erreur.message
                    : 'Impossible d’utiliser le joker.',
            );
        } finally {
            setActivationJoker(false);
        }
    }

    async function chargerQuestionSuivante(
        requeteApi: RequeteAuthentifiee,
    ) {
        const suivante = await recupererQuestionSuivante(
            requeteApi,
            partieId,
        );

        setResultat(suivante);
        setChoix(null);
        setCorrection(null);
        setVoirBilan(false);
        setNiveauSuivantDemarre(false);
    }

    async function passerQuestionSuivante() {
        if (!requete || !idValide || !peutAvancer || chargeQuestion) {
            return;
        }

        setChargeQuestion(true);
        setErreurEnvoi('');

        try {
            await chargerQuestionSuivante(requete);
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
        if (
            !requete ||
            !idValide ||
            chargeQuestion ||
            correction?.statut_partie !== 'niveau_reussi'
        ) {
            return;
        }

        setChargeQuestion(true);
        setErreurEnvoi('');

        try {
            if (!niveauSuivantDemarre) {
                await continuerPartie(requete, partieId);
                setNiveauSuivantDemarre(true);
            }

            await chargerQuestionSuivante(requete);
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

    return {
        resultat,
        questionEnCours,
        niveauActuel,
        totalQuestions,
        numeroQuestion,
        viesRestantes,
        score,
        jokersRestants,
        choix,
        correction,
        envoi,
        erreurEnvoi,
        chargeQuestion,
        voirBilan,
        niveauSuivantDemarre,
        peutAvancer,
        setChoix,
        setVoirBilan,
        validerReponse,
        passerQuestionSuivante,
        lancerNiveauSuivant,
        activationJoker,
        activerJoker,
    };
}