import {useState} from 'react';
import {router} from 'expo-router';

import {connecter} from '@/services/authentificationService';
import {useSession} from '@/context/SessionContext';

export function useConnexionController() {
    const [email, setEmail] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [messageErreur, setMessageErreur] = useState('');
    const [enCours, setEnCours] = useState(false);

    const {ouvrirSession} = useSession();

    const formulaireComplet =
        email.trim() !== '' && motDePasse !== '';

    function modifierAdresseEmail(valeur: string) {
        setEmail(valeur);
        setMessageErreur('');
    }

    function modifierMotDePasse(valeur: string) {
        setMotDePasse(valeur);
        setMessageErreur('');
    }

    async function gererConnexion() {
        if (!formulaireComplet || enCours) {
            return;
        }

        setEnCours(true);
        setMessageErreur('');

        try {
            const resultat = await connecter({
                email: email.trim(),
                mot_de_passe: motDePasse,
            });

            ouvrirSession({
                utilisateur: resultat.utilisateur,
                authentification: resultat.authentification,
            });

            setMotDePasse('');
            router.replace('/');
        } catch (erreur) {
            setMessageErreur(
                erreur instanceof Error
                    ? erreur.message
                    : 'Une erreur est survenue pendant la connexion.',
            );
        } finally {
            setEnCours(false);
        }
    }

    return {
        email,
        motDePasse,
        messageErreur,
        formulaireComplet,
        enCours,
        modifierAdresseEmail,
        modifierMotDePasse,
        gererConnexion,
    };
}