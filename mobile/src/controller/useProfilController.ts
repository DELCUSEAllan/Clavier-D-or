<?php

import {useState} from 'react';

import {useSession} from '@/context/SessionContext';
import {deconnecter} from '@/services/authentificationService';

export function useProfilController() {
    const {
        session,
        fermerSession,
        requeteAuthentifiee,
    } = useSession();

    const [enCours, setEnCours] = useState(false);
    const [messageErreur, setMessageErreur] = useState('');

    async function gererDeconnexion() {
        if (!requeteAuthentifiee || enCours) {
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
        enCours,
        messageErreur,
        gererDeconnexion,
    };
}