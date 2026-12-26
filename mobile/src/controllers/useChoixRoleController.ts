import {useRef, useState} from 'react';
import {router, useLocalSearchParams} from 'expo-router';

import {useSession} from '@/contexts/SessionContext';

import type {PartieActuelle, RoleJoueur} from '@/models/partie';
import {demarrerPartie, recupererPartieActuelle} from '@/services/partieService';

export function useChoixRoleController() {
    const {requeteAuthentifiee} = useSession();

    const {niveau, mode} = useLocalSearchParams<{
        niveau?: string;
        mode?: string;
    }>();

    const [roleChoisi, setRoleChoisi] =
        useState<RoleJoueur>('front');

    const [enCours, setEnCours] = useState(false);
    const [erreur, setErreur] = useState('');

    const [partieAConfirmer, setPartieAConfirmer] =
        useState<PartieActuelle | null>(null);

    const lancementEnCours = useRef(false);

    const estRejeu = mode === 'rejeu';

    const numeroNiveau =
        niveau === undefined ? undefined : Number(niveau);

    function selectionnerRole(role: RoleJoueur) {
        if (enCours) return;

        setRoleChoisi(role);
        setErreur('');
    }

    function retourner() {
        if (enCours) return;

        if (router.canGoBack()) {
            router.back();
            return;
        }

        router.replace('/');
    }

    function annulerRejeu() {
        setPartieAConfirmer(null);
    }

    async function commencerPartie(
        confirmation?: PartieActuelle,
    ) {
        if (!requeteAuthentifiee || lancementEnCours.current) {
            return;
        }

        if (estRejeu && !niveau) {
            setErreur('Ce niveau est invalide.');
            return;
        }

        if (
            numeroNiveau !== undefined &&
            (
                !Number.isSafeInteger(numeroNiveau) ||
                numeroNiveau < 1 ||
                numeroNiveau > 6
            )
        ) {
            setErreur('Ce niveau est invalide.');
            return;
        }

        lancementEnCours.current = true;

        setPartieAConfirmer(null);
        setEnCours(true);
        setErreur('');

        try {
            // Vérification de la partie active avant un rejeu.
            if (estRejeu && !confirmation) {
                const partieActuelle =
                    await recupererPartieActuelle(
                        requeteAuthentifiee,
                    );

                if (
                    partieActuelle?.action_attendue === 'reprendre'
                ) {
                    const estNiveauActuel =
                        partieActuelle.partie.niveau_actuel
                        === numeroNiveau;

                    if (estNiveauActuel) {
                        router.replace({
                            pathname: '/partie/[id]',
                            params: {
                                id: String(
                                    partieActuelle.partie.id,
                                ),
                            },
                        });

                        return;
                    }

                    setPartieAConfirmer(partieActuelle);
                    return;
                }
            }

            const resultat = await demarrerPartie(
                requeteAuthentifiee,
                roleChoisi,
                numeroNiveau,
                estRejeu
                    ? {
                        partieConfirmee: confirmation ?? null,
                    }
                    : undefined,
            );

            if (resultat.type === 'existante') {
                router.replace('/');
                return;
            }

            router.replace({
                pathname: '/partie/[id]',
                params: {
                    id: String(resultat.partieId),
                },
            });
        } catch (erreur) {
            setErreur(
                erreur instanceof Error
                    ? erreur.message
                    : 'Impossible de démarrer la partie.',
            );
        } finally {
            lancementEnCours.current = false;
            setEnCours(false);
        }
    }

    function confirmerRejeu() {
        if (!partieAConfirmer) return;

        void commencerPartie(partieAConfirmer);
    }

    return {
        roleChoisi,
        enCours,
        erreur,
        estRejeu,
        numeroNiveau,
        partieAConfirmer,
        demarrageAutorise: !!requeteAuthentifiee && !enCours,
        selectionnerRole,
        retourner,
        commencerPartie,
        annulerRejeu,
        confirmerRejeu,
    };
}