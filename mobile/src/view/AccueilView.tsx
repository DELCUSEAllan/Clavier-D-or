import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import LogoClavierOr from '@/components/LogoClavierOr';
import BoutonPrincipal from '@/components/BoutonPrincipal';
import { useSession } from '@/context/SessionContext';

import type { RequeteAuthentifiee } from '@/services/apiService';
import {
    continuerPartie,
    demarrerPartie,
    type PartieActuelle,
    recupererPartieActuelle,
} from '@/services/partieService';

import { styles } from './AccueilView.styles';

type LecturePartie = {
    version: number;
    requete: RequeteAuthentifiee;
} & (
    | { partie: PartieActuelle | null }
    | { erreur: string }
    );

export default function AccueilView() {
    const { session, requeteAuthentifiee } = useSession();

    const [enCours, setEnCours] = useState(false);
    const [message, setMessage] = useState('');
    const [version, setVersion] = useState(0);
    const [lecture, setLecture] = useState<LecturePartie | null>(null);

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

    useFocusEffect(
        useCallback(() => {
            if (!requeteAuthentifiee) return;

            let actif = true;

            recupererPartieActuelle(requeteAuthentifiee)
                .then((partie) => {
                    if (actif) {
                        setLecture({
                            version,
                            requete: requeteAuthentifiee,
                            partie,
                        });
                    }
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

    async function jouer() {
        if (!requeteAuthentifiee || enCours) return;

        setEnCours(true);
        setMessage('');

        try {
            await demarrerPartie(requeteAuthentifiee);
            actualiserPartie();
        } catch (erreur) {
            setMessage(
                erreur instanceof Error
                    ? erreur.message
                    : 'Une erreur est survenue.',
            );
        } finally {
            setEnCours(false);
        }
    }

    async function ouvrirPartieActuelle() {
        if (!requeteAuthentifiee || !partieActuelle || enCours) return;

        const partieId = partieActuelle.partie.id;

        setEnCours(true);
        setMessage('');

        try {
            if (partieActuelle.action_attendue === 'continuer') {
                await continuerPartie(requeteAuthentifiee, partieId);
                actualiserPartie();
            }

            router.push({
                pathname: '/partie/[id]',
                params: { id: String(partieId) },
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

    return (
        <SafeAreaView style={styles.ecran}>
            <LogoClavierOr />

            <Text accessibilityRole="header" style={styles.titre}>
                {session ? `Bienvenue, ${session.utilisateur.pseudo} !` : 'Bienvenue !'}
            </Text>

            {session && !resultatLecture && (
                <Text style={styles.infoPartie}>Chargement…</Text>
            )}

            {session && resultatLecture && 'erreur' in resultatLecture && (
                <View style={styles.cartePartie}>
                    <Text style={styles.infoPartie}>{resultatLecture.erreur}</Text>
                    <BoutonPrincipal
                        libelle="Réessayer"
                        onPress={actualiserPartie}
                    />
                </View>
            )}

            {session && partieActuelle && (
                <View style={styles.cartePartie}>
                    <Text style={styles.marque}>PARTIE EN COURS</Text>

                    <Text style={styles.infoPartie}>
                        {`Niveau ${partieActuelle.partie.niveau_actuel}${
                            partieActuelle.theme ? ` · ${partieActuelle.theme}` : ''
                        }`}
                    </Text>

                    <Text style={styles.infoPartie}>
                        {partieActuelle.partie.jokers_restants}{' '}
                        {partieActuelle.partie.jokers_restants === 1 ? 'joker' : 'jokers'}
                    </Text>

                    {partieActuelle.action_attendue === 'continuer' && (
                        <Text style={styles.infoPartie}>Niveau réussi !</Text>
                    )}

                    <BoutonPrincipal
                        libelle={
                            enCours
                                ? 'Chargement…'
                                : partieActuelle.action_attendue === 'continuer'
                                    ? `Continuer vers le niveau ${partieActuelle.partie.niveau_actuel + 1}`
                                    : 'Reprendre la partie'
                        }
                        desactive={enCours}
                        onPress={ouvrirPartieActuelle}
                    />
                </View>
            )}

            {session && resultatLecture && 'partie' in resultatLecture && !partieActuelle && (
                <BoutonPrincipal
                    libelle={enCours ? 'Démarrage…' : 'Nouvelle partie'}
                    desactive={enCours}
                    onPress={jouer}
                />
            )}

            {message !== '' && (
                <Text accessibilityLiveRegion="polite" style={styles.infoPartie}>
                    {message}
                </Text>
            )}
        </SafeAreaView>
    );
}