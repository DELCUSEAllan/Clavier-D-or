import { useState } from 'react';

export function useConnexionController() {
    const [email, setEmail] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [message, setMessage] = useState('');

    const formulaireComplet = email.trim() !== '' && motDePasse !== '';

    function gererConnexion() {
        setMessage('Sois pas impatient ça arrive...');
    }

    return {
        email,
        setEmail,
        motDePasse,
        setMotDePasse,
        message,
        formulaireComplet,
        gererConnexion,
    };
}