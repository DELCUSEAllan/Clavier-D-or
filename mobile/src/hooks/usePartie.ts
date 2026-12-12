import {useEffect, useState} from 'react';

import type {CorrectionReponse, ReponseQuestionSuivante,} from '@/services/partieService';
import {continuerPartie, recupererQuestionSuivante, repondreQuestion, utiliserJoker} from '@/services/partieService';

type LectureQuestion = ReponseQuestionSuivante | { erreur: string };

export function usePartie(partieId: number, jeton?: string) {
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

    const numeroQuestion = questionEnCours
        ? questionEnCours.question.ordre - (niveauActuel - 1) * 7
        : 0;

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
        if (!jeton || !idValide) return;

        let actif = true;

        recupererQuestionSuivante(jeton, partieId)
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
    }, [jeton, partieId, idValide]);

    async function validerReponse() {
        if (
            !jeton ||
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
                jeton,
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
            !jeton ||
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
                jeton,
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

    async function chargerQuestionSuivante(jetonAcces: string) {
        const suivante = await recupererQuestionSuivante(
            jetonAcces,
            partieId,
        );

        setResultat(suivante);
        setChoix(null);
        setCorrection(null);
        setVoirBilan(false);
        setNiveauSuivantDemarre(false);
    }

    async function passerQuestionSuivante() {
        if (!jeton || !idValide || !peutAvancer || chargeQuestion) {
            return;
        }

        setChargeQuestion(true);
        setErreurEnvoi('');

        try {
            await chargerQuestionSuivante(jeton);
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
            !jeton ||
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
                await continuerPartie(jeton, partieId);
                setNiveauSuivantDemarre(true);
            }

            await chargerQuestionSuivante(jeton);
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