import {useCallback, useRef, useState} from 'react';
import {router, useFocusEffect} from 'expo-router';

import {useSession} from '@/contexts/SessionContext';

import type {Niveau, Progression} from '@/models/progression';
import {recupererProgression} from '@/services/progressionService';

import {recupererPartieActuelle} from '@/services/partieService';

export function useProgressionController() {
    const { requeteAuthentifiee } = useSession();

    const [donnees, setDonnees] = useState<Progression | null>(null);
    const [niveauActif, setNiveauActif] = useState<number | null>(null);
    const [chargement, setChargement] = useState(true);
    const [partieAReprendre, setPartieAReprendre] = useState<number | null>(null);
    const niveauEnCours: number | null = null;
    const [erreur, setErreur] = useState('');
    const requeteActuelle = useRef(0);

    const chargerProgression = useCallback(async () => {
        const requete = ++requeteActuelle.current;

        if (!requeteAuthentifiee) {
            setDonnees(null);
            setNiveauActif(null);
            setChargement(false);
            setErreur('Connecte-toi pour consulter ta progression.');
            return;
        }

        setChargement(true);
        setErreur('');
        setDonnees(null);
        setNiveauActif(null);

        try {
            const [progression, partie] = await Promise.all([
                recupererProgression(requeteAuthentifiee),
                recupererPartieActuelle(requeteAuthentifiee),
            ]);

            if (requete !== requeteActuelle.current) return;

            setDonnees(progression);
            setPartieAReprendre(partie?.action_attendue === 'reprendre' ? partie.partie.id : null);

            setNiveauActif(
                partie?.action_attendue === 'reprendre'
                    ? partie.partie.niveau_actuel
                    : null,
            );
        } catch (erreur) {
            if (requete !== requeteActuelle.current) return;

            setErreur(
                erreur instanceof Error
                    ? erreur.message
                    : 'Impossible de charger la progression.',
            );
        } finally {
            if (requete === requeteActuelle.current) {
                setChargement(false);
            }
        }
    }, [requeteAuthentifiee]);

    useFocusEffect(
        useCallback(() => {
            void chargerProgression();

            return () => {
                requeteActuelle.current++;
            };
        }, [chargerProgression]),
    );

    function jouerNiveau(niveau: Niveau) {
        if (!requeteAuthentifiee || niveauEnCours !== null) return;

        const scoreMaximal = niveau.numero_niveau === 6
            ? 20000
            : 7000;

        if (
            !niveau.est_deverrouille ||
            niveau.meilleur_score >= scoreMaximal
        ) {
            return;
        }

        if (niveau.numero_niveau === niveauActif && partieAReprendre !== null) {
            router.push({
                pathname: '/partie/[id]',
                params: {id: String(partieAReprendre)},
            });
            return;
        }

        router.push({
            pathname: '/choix-role',
            params: {
                niveau: String(niveau.numero_niveau),
                mode: 'rejeu',
            },
        });
    }

    return {
        donnees,
        niveauActif,
        chargement,
        niveauEnCours,
        erreur,
        jouerNiveau,
        reessayer: chargerProgression,
    };
}
