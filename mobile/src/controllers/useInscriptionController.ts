import {useState} from 'react';
import {router} from 'expo-router';
import {inscrire} from '@/services/authentificationService';

export function useInscriptionController() {
    const [formulaire, setFormulaire] = useState({
        pseudo: '',
        email: '',
        mot_de_passe: '',
        mot_de_passe_confirmation: '',
    });
    const [enCours, setEnCours] = useState(false);
    const [message, setMessage] = useState('');

    const formulaireComplet =
        formulaire.pseudo.trim() !== '' &&
        formulaire.email.trim() !== '' &&
        formulaire.mot_de_passe !== '' &&
        formulaire.mot_de_passe_confirmation !== '';

    async function envoyerInscription() {
        if (!formulaireComplet || enCours) return;

        if (formulaire.mot_de_passe !== formulaire.mot_de_passe_confirmation) {
            setMessage('Les deux mots de passe doivent être identiques.');
            return;
        }

        setEnCours(true);
        setMessage('');

        try {
            await inscrire({
                ...formulaire,
                pseudo: formulaire.pseudo.trim(),
                email: formulaire.email.trim(),
            });
            router.replace('/connexion');
        } catch (erreur) {
            setMessage(
                erreur instanceof Error ? erreur.message : 'L’inscription a échoué.',
            );
        } finally {
            setEnCours(false);
        }
    }

    return {
        formulaire,
        setFormulaire,
        enCours,
        message,
        formulaireComplet,
        envoyerInscription,
    };
}
