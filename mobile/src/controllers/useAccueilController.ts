import {router, useFocusEffect} from 'expo-router';
import {useCallback, useState} from 'react';
import {useSession} from '@/contexts/SessionContext';
import type {RequeteAuthentifiee} from '@/models/api';
import type {PartieActuelle} from '@/models/partie';
import {continuerPartie, recupererPartieActuelle} from '@/services/partieService';

type LecturePartie = {
    version: number;
    requete: RequeteAuthentifiee;
} & (
    | { partie: PartieActuelle | null }
    | { erreur: string }
    );

export function useAccueilController() {
    const {session, requeteAuthentifiee} = useSession();

    const [enCours, setEnCours] = useState(false);
    const [message, setMessage] = useState('');
    const [version, setVersion] = useState(0);

    const [lecture, setLecture] =
        useState<LecturePartie | null>(null);

    const resultatLecture =
        lecture &&
        lecture.version === version &&
        lecture.requete === requeteAuthentifiee
            ? lecture
            : null;

    const partieActuelle =
        resultatLecture && 'partie' in resultatLecture
            ? resultatLecture.partie
            : null;

    const niveauReussi =
        partieActuelle?.action_attendue === 'continuer';

    useFocusEffect(
        useCallback(() => {
            if (!requeteAuthentifiee) return;

            let actif = true;

            recupererPartieActuelle(requeteAuthentifiee)
                .then((partie) => {
                    if (!actif) return;

                    setLecture({
                        version,
                        requete: requeteAuthentifiee,
                        partie,
                    });
                })
                .catch((erreur: unknown) => {
                    if (!actif) return;

                    setLecture({
                        version,
                        requete: requeteAuthentifiee,
                        erreur: erreur instanceof Error
                            ? erreur.message
                            : 'Impossible de charger ta partie.',
                    });
                });

            return () => {
                actif = false;
            };
        }, [requeteAuthentifiee, version]),
    );

    function actualiserPartie() {
        setVersion((actuelle) => actuelle + 1);
    }

    function ouvrirChoixDuRole() {
        if (!requeteAuthentifiee || enCours) return;

        router.push('/choix-role');
    }

    async function ouvrirPartieActuelle() {
        if (
            !requeteAuthentifiee ||
            !partieActuelle ||
            enCours
        ) {
            return;
        }

        const partieId = partieActuelle.partie.id;

        setEnCours(true);
        setMessage('');

        try {
            if (niveauReussi) {
                await continuerPartie(
                    requeteAuthentifiee,
                    partieId,
                );

                actualiserPartie();
            }

            router.push({
                pathname: '/partie/[id]',
                params: {
                    id: String(partieId),
                },
            });
        } catch (erreur) {
            setMessage(
                erreur instanceof Error
                    ? erreur.message
                    : 'Impossible d’ouvrir ta partie.',
            );
        } finally {
            setEnCours(false);
        }
    }

    return {
        session,
        resultatLecture,
        partieActuelle,
        niveauReussi,
        enCours,
        message,
        actualiserPartie,
        ouvrirChoixDuRole,
        ouvrirPartieActuelle,
    };
}
