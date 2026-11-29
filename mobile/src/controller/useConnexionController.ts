import { useState } from 'react';
import { connecter } from '@/services/authentificationService';

export function useConnexionController() {
    const [email, setEmail] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [message, setMessage] = useState('');
    const [enCours, setEnCours] = useState(false);

    const formulaireComplet = email.trim() !== '' && motDePasse !== '';

    async function gererConnexion() {
        if (!formulaireComplet || enCours) {
            return;
        }

        setEnCours(true);
        setMessage('');

        try {
            const resultat = await connecter({
                email: email.trim(),
                mot_de_passe: motDePasse,
            });

            setMotDePasse('');
            setMessage(`Connexion réussie. Bienvenue, ${resultat.utilisateur.pseudo} !`);
        } catch (erreur) {
            setMessage(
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
        setEmail,
        motDePasse,
        setMotDePasse,
        message,
        formulaireComplet,
        gererConnexion,
        enCours,
    };
}