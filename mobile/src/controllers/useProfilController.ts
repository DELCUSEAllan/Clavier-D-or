import {useCallback, useState} from 'react';
import {router, useFocusEffect} from 'expo-router';

import {useSession} from '@/contexts/SessionContext';

import type {StatistiquesJoueur} from '@/models/statistiques';

import {deconnecter} from '@/services/authentificationService';
import {recupererStatistiquesDuJoueur,} from '@/services/statistiquesService';

import {telechargerRapportMission} from '@/services/bilanPdfService';

const SCORE_MAXIMAL_GLOBAL = 55000;

export function useProfilController() {
    const {
        session,
        fermerSession,
        requeteAuthentifiee,
    } = useSession();

    const [statistiques, setStatistiques] =
        useState<StatistiquesJoueur | null>(null);

    const [chargementStatistiques, setChargementStatistiques] =
        useState(true);

    const [erreurStatistiques, setErreurStatistiques] =
        useState('');

    const [enCours, setEnCours] = useState(false);
    const [messageErreur, setMessageErreur] = useState('');
    const [telechargementEnCours, setTelechargementEnCours] =
        useState(false);

    useFocusEffect(
        useCallback(() => {
            if (!requeteAuthentifiee) {
                setStatistiques(null);
                setChargementStatistiques(false);
                return;
            }

            let actif = true;

            setChargementStatistiques(true);
            setErreurStatistiques('');

            recupererStatistiquesDuJoueur(requeteAuthentifiee)
                .then((donnees) => {
                    if (actif) {
                        setStatistiques(donnees);
                    }
                })
                .catch((erreur: unknown) => {
                    if (!actif) return;

                    setErreurStatistiques(
                        erreur instanceof Error
                            ? erreur.message
                            : 'Impossible de charger les statistiques.',
                    );
                })
                .finally(() => {
                    if (actif) {
                        setChargementStatistiques(false);
                    }
                });

            return () => {
                actif = false;
            };
        }, [requeteAuthentifiee]),
    );

    const nombreAbandons = statistiques
        ? statistiques.nombre_parties
        - statistiques.victoires
        - statistiques.defaites
        : 0;

    const pourcentageScoreGlobal = statistiques
        ? Math.min(
            100,
            Math.max(
                0,
                (statistiques.score_global / SCORE_MAXIMAL_GLOBAL) * 100,
            ),
        )
        : 0;

    const initialeUtilisateur =
        session?.utilisateur.pseudo
            .trim()
            .charAt(0)
            .toUpperCase() || '?';

    function ouvrirJournalDeBord() {
        if (enCours) return;

        router.push('/historique');
    }

    async function gererTelechargementRapportMission() {
        if (
            !requeteAuthentifiee ||
            telechargementEnCours ||
            enCours
        ) {
            return;
        }

        setTelechargementEnCours(true);
        setMessageErreur('');

        try {
            await telechargerRapportMission(
                requeteAuthentifiee,
            );
        } catch (erreur) {
            setMessageErreur(
                erreur instanceof Error
                    ? erreur.message
                    : 'Le téléchargement du rapport a échoué.',
            );
        } finally {
            setTelechargementEnCours(false);
        }
    }

    async function gererDeconnexion() {
        if (!requeteAuthentifiee || enCours || telechargementEnCours) {
            return;
        }

        setEnCours(true);
        setMessageErreur('');

        try {
            await deconnecter(requeteAuthentifiee);
            fermerSession();
        } catch (erreur) {
            setMessageErreur(
                erreur instanceof Error
                    ? erreur.message
                    : 'La déconnexion a échoué.',
            );
        } finally {
            setEnCours(false);
        }
    }

    return {
        utilisateur: session?.utilisateur,
        initialeUtilisateur,
        statistiques,
        nombreAbandons,
        scoreMaximalGlobal: SCORE_MAXIMAL_GLOBAL,
        pourcentageScoreGlobal,
        chargementStatistiques,
        erreurStatistiques,
        enCours,
        messageErreur,
        telechargementEnCours,
        gererTelechargementRapportMission,
        ouvrirJournalDeBord,
        gererDeconnexion,
    };
}