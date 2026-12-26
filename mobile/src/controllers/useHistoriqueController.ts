import {useCallback, useState} from 'react';
import {router, useFocusEffect} from 'expo-router';

import {useSession} from '@/contexts/SessionContext';

import type {PaginationHistorique, PartieHistorique,} from '@/models/statistiques';

import {recupererHistoriqueDuJoueur,} from '@/services/statistiquesService';

export function useHistoriqueController() {
    const {requeteAuthentifiee} = useSession();

    const [parties, setParties] =
        useState<PartieHistorique[]>([]);

    const [pagination, setPagination] =
        useState<PaginationHistorique | null>(null);

    const [demandeHistorique, setDemandeHistorique] = useState({
        page: 1,
    });
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState('');

    useFocusEffect(
        useCallback(() => {
            if (!requeteAuthentifiee) return;

            let actif = true;

            setChargement(true);
            setErreur('');

            recupererHistoriqueDuJoueur(
                requeteAuthentifiee,
                demandeHistorique.page,
            )
                .then((donnees) => {
                    if (!actif) return;

                    setParties(donnees.historique);
                    setPagination(donnees.pagination);
                })
                .catch((erreur: unknown) => {
                    if (!actif) return;

                    setErreur(
                        erreur instanceof Error
                            ? erreur.message
                            : 'Impossible de charger le journal de bord.',
                    );
                })
                .finally(() => {
                    if (actif) {
                        setChargement(false);
                    }
                });

            return () => {
                actif = false;
            };
        }, [requeteAuthentifiee, demandeHistorique] ),
    );

    function afficherPageSuivante() {
        if (
            !pagination ||
            chargement ||
            pagination.page_actuelle >= pagination.derniere_page
        ) {
            return;
        }

        setDemandeHistorique({
            page: pagination.page_actuelle + 1,
        });
    }

    function afficherPagePrecedente() {
        if (
            !pagination ||
            chargement ||
            pagination.page_actuelle <= 1
        ) {
            return;
        }

        setDemandeHistorique({
            page: pagination.page_actuelle - 1,
        });
    }

    function reessayerChargementHistorique() {
        if (chargement) return;

        setDemandeHistorique((demandeActuelle) => ({
            ...demandeActuelle,
        }));
    }

    function retournerAuProfil() {
        if (router.canGoBack()) {
            router.back();
            return;
        }

        router.replace('/profil');
    }

    return {
        parties,
        pagination,
        chargement,
        erreur,
        afficherPageSuivante,
        afficherPagePrecedente,
        reessayerChargementHistorique,
        retournerAuProfil,
    };
}