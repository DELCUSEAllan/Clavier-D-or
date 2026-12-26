import {useState} from 'react';
import {demanderReinitialisation} from '@/services/authentificationService';

export function useMotDePasseOublieController() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [enCours, setEnCours] = useState(false);

    async function envoyerDemande() {
        if (!email.trim() || enCours) return;

        setEnCours(true);
        setMessage('');

        try {
            setMessage(await demanderReinitialisation(email));
        } catch (erreur) {
            setMessage(
                erreur instanceof Error
                    ? erreur.message
                    : 'Impossible d’envoyer la demande.',
            );
        } finally {
            setEnCours(false);
        }
    }

    return {
        email,
        setEmail,
        message,
        enCours,
        envoyerDemande,
    };
}
