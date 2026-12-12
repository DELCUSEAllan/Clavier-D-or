import {useCallback, useRef, useState} from 'react';
import {router, useFocusEffect} from 'expo-router';

import {useSession} from '@/context/SessionContext';

import {type Niveau, type Progression, recupererProgression,} from '@/services/progressionService';

import {demarrerPartie, recupererPartieActuelle,} from '@/services/partieService';

export function useProgression() {
    const { requeteAuthentifiee } = useSession();

    const [donnees, setDonnees] = useState<Progression | null>(null);
    const [niveauActif, setNiveauActif] = useState<number | null>(null);
    const [chargement, setChargement] = useState(true);
    const [niveauEnCours, setNiveauEnCours] = useState<number | null>(null);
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

    async function jouerNiveau(niveau: Niveau) {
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

        setNiveauEnCours(niveau.numero_niveau);
        setErreur('');

        try {
            const resultat = await demarrerPartie(
                requeteAuthentifiee,
                'mobile',
                niveau.numero_niveau,
            );

            if (resultat.type === 'existante') {
                router.replace('/');
                return;
            }

            router.push({
                pathname: '/partie/[id]',
                params: {
                    id: String(resultat.partieId),
                },
            });
        } catch (erreur) {
            setErreur(
                erreur instanceof Error
                    ? erreur.message
                    : 'Impossible de démarrer ce niveau.',
            );
        } finally {
            setNiveauEnCours(null);
        }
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