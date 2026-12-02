import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import BoutonPrincipal from '@/components/BoutonPrincipal';
import { useSession } from '@/context/SessionContext';
import { demarrerPartie, recupererPartieActuelle } from '@/services/partieService';
import type { PartieActuelle } from '@/services/partieService';

import { styles } from './AccueilView.styles';

type LecturePartie = { version: number; jeton: string } & (
    | { partie: PartieActuelle | null }
    | { erreur: string }
    );

export default function AccueilView() {
    const { session } = useSession();
    const jeton = session?.authentification.jeton_acces;

    const [enCours, setEnCours] = useState(false);
    const [message, setMessage] = useState('');
    const [version, setVersion] = useState(0);
    const [lecture, setLecture] = useState<LecturePartie | null>(null);

    const resultatLecture =
        lecture && lecture.version === version && lecture.jeton === jeton
            ? lecture
            : null;

    const partieActuelle =
        resultatLecture && 'partie' in resultatLecture ? resultatLecture.partie : null;

    useEffect(() => {
        if (!jeton) return;

        let actif = true;

        recupererPartieActuelle(jeton)
            .then((partie) => {
                if (actif) setLecture({ version, jeton, partie });
            })
            .catch((erreur: unknown) => {
                if (!actif) return;

                setLecture({
                    version,
                    jeton,
                    erreur: erreur instanceof Error
                        ? erreur.message
                        : 'Impossible de charger ta partie.',
                });
            });

        return () => {
            actif = false;
        };
    }, [jeton, version]);

    async function jouer() {
        if (!jeton || enCours) return;

        setEnCours(true);
        setMessage('');

        try {
            await demarrerPartie(jeton);
            setVersion((actuelle) => actuelle + 1);
        } catch (erreur) {
            setMessage(
                erreur instanceof Error ? erreur.message : 'Une erreur est survenue.',
            );
        } finally {
            setEnCours(false);
        }
    }

    return (
        <SafeAreaView style={styles.ecran}>
            <Text style={styles.marque}>LE CLAVIER D’OR</Text>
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
                        onPress={() => setVersion((actuelle) => actuelle + 1)}
                    />
                </View>
            )}

            {session && partieActuelle && (
                <View style={styles.cartePartie}>
                    <Text style={styles.marque}>PARTIE EN COURS</Text>
                    <Text style={styles.infoPartie}>
                        {`Niveau ${partieActuelle.partie.niveau_actuel ?? 'inconnu'}${
                            partieActuelle.theme ? ` · ${partieActuelle.theme}` : ''
                        }`}
                    </Text>
                    <Text style={styles.infoPartie}>
                        {partieActuelle.partie.jokers_restants}{' '}
                        {partieActuelle.partie.jokers_restants === 1 ? 'joker' : 'jokers'}
                    </Text>
                    {partieActuelle.action_attendue === 'reprendre' ? (
                        <BoutonPrincipal
                            libelle="Reprendre la partie"
                            onPress={() => router.push({
                                pathname: '/partie/[id]',
                                params: { id: String(partieActuelle.partie.id) },
                            })}
                        />
                    ) : (
                        <Text style={styles.infoPartie}>Niveau réussi !</Text>
                    )}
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