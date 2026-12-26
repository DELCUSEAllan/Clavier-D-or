import {createContext, type PropsWithChildren, useCallback, useContext, useEffect, useState,} from 'react';

import {AppState, Pressable, StyleSheet, Switch, Text, View,} from 'react-native';

import {type AudioPlayer, useAudioPlayer,} from 'expo-audio';

import {useIsFocused, usePathname} from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

import AnimationDemarrage from '@/components/multimedia/AnimationDemarrage';

import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';

const musiqueAmbiance = require('@/assets/audio/ambiance.mp3');
const musiquePlatine = require('@/assets/audio/platine.mp3');

const CLE_MUSIQUE = 'clavier-or:musique';

type OptionsMusique = {
    active: boolean;
    volume: number;
};

const OPTIONS_PAR_DEFAUT: OptionsMusique = {
    active: true,
    volume: 20,
};

type ContexteMusiqueType = {
    options: OptionsMusique;
    modifier: (options: OptionsMusique) => void;
    celebrer: (actif: boolean) => void;
};

type LecteursMusiqueProps = {
    volume: number;
    platineActif: boolean;
    terminerCelebration: () => void;
};

const ContexteMusique = createContext<ContexteMusiqueType | null>(
    null,
);

// Configure un lecteur audio Expo.
function configurerLecteur(
    lecteur: AudioPlayer,
    volume: number,
    boucle: boolean,
) {
    lecteur.volume = volume;
    lecteur.loop = boucle;
}

// Gère les musiques après la cinématique.
function LecteursMusique({
                             volume,
                             platineActif,
                             terminerCelebration,
                         }: LecteursMusiqueProps) {
    const chemin = usePathname();

    const enPartie = chemin.startsWith('/partie/');

    const ambiance = useAudioPlayer(musiqueAmbiance);
    const victoire = useAudioPlayer(musiquePlatine);

    const [applicationActive, setApplicationActive] = useState(
        AppState.currentState !== 'background',
    );

    // Détecte le passage en arrière-plan.
    useEffect(() => {
        const abonnement = AppState.addEventListener(
            'change',
            (etat) => {
                setApplicationActive(etat === 'active');
            },
        );

        return () => abonnement.remove();
    }, []);

    // Détecte la fin de la musique du trophée.
    useEffect(() => {
        const abonnement = victoire.addListener(
            'playbackStatusUpdate',
            (statut) => {
                if (statut.didJustFinish) {
                    terminerCelebration();
                }
            },
        );

        return () => abonnement.remove();
    }, [victoire, terminerCelebration]);

    // Réduit le volume lorsque le joueur répond aux questions.
    useEffect(() => {
        const volumeAmbiance = volume / 2;

        configurerLecteur(
            ambiance,
            volumeAmbiance,
            true,
        );

        configurerLecteur(
            victoire,
            volume,
            false,
        );
    }, [ambiance, victoire, volume, enPartie]);

    // Sélectionne la musique à jouer.
    useEffect(() => {
        if (!applicationActive || volume === 0) {
            ambiance.pause();
            victoire.pause();
            return;
        }

        if (platineActif) {
            ambiance.pause();
            victoire.play();
            return;
        }

        victoire.pause();
        ambiance.play();
    }, [
        ambiance,
        victoire,
        applicationActive,
        platineActif,
        volume,
    ]);

    // Prépare la prochaine célébration.
    useEffect(() => {
        if (!platineActif) {
            void victoire.seekTo(0).catch(() => {
                console.warn(
                    'Impossible de réinitialiser la musique.',
                );
            });
        }
    }, [platineActif, victoire]);

    // Ce composant gère uniquement le son.
    return null;
}

export function Musique({children}: PropsWithChildren) {
    const [options, setOptions] = useState<OptionsMusique | null>(
        null,
    );

    const [introVisible, setIntroVisible] = useState(true);

    const [platineActif, setPlatineActif] = useState(false);

    const terminerIntroduction = useCallback(() => {
        setIntroVisible(false);
    }, []);

    const terminerCelebration = useCallback(() => {
        setPlatineActif(false);
    }, []);

    // Récupère les préférences enregistrées sur l'appareil.
    useEffect(() => {
        async function chargerPreferences() {
            try {
                const valeur = await AsyncStorage.getItem(
                    CLE_MUSIQUE,
                );

                if (!valeur) {
                    setOptions(OPTIONS_PAR_DEFAUT);
                    return;
                }

                const preferences = JSON.parse(valeur);

                if (
                    typeof preferences?.active === 'boolean'
                    && Number.isInteger(preferences.volume)
                    && preferences.volume >= 5
                    && preferences.volume <= 100
                ) {
                    setOptions(preferences);
                } else {
                    setOptions(OPTIONS_PAR_DEFAUT);
                }
            } catch {
                setOptions(OPTIONS_PAR_DEFAUT);
            }
        }

        void chargerPreferences();
    }, []);

    function modifierPreferences(
        nouvellesOptions: OptionsMusique,
    ) {
        setOptions(nouvellesOptions);

        AsyncStorage.setItem(
            CLE_MUSIQUE,
            JSON.stringify(nouvellesOptions),
        ).catch(() => {
            console.warn(
                'Impossible de sauvegarder les préférences audio.',
            );
        });
    }

    // Attend le chargement des préférences avant de créer
    // les lecteurs multimédias, notamment sur le Web.
    if (!options) {
        return null;
    }

    const volume = options.active
        ? options.volume / 100
        : 0;

    return (
        <ContexteMusique.Provider
            value={{
                options,
                modifier: modifierPreferences,
                celebrer: setPlatineActif,
            }}
        >
            {children}

            {introVisible ? (
                <AnimationDemarrage
                    volume={volume}
                    terminer={terminerIntroduction}
                />
            ) : (
                <LecteursMusique
                    volume={volume}
                    platineActif={platineActif}
                    terminerCelebration={terminerCelebration}
                />
            )}
        </ContexteMusique.Provider>
    );
}

// Déclenche la célébration lors du déblocage du trophée.
export function useMusiquePlatine(debloque: boolean) {
    const contexte = useContext(ContexteMusique);

    const celebrer = contexte?.celebrer;

    const actif = useIsFocused();

    useEffect(() => {
        if (!actif || !debloque || !celebrer) {
            return;
        }

        celebrer(true);

        return () => celebrer(false);
    }, [actif, debloque, celebrer]);
}

// Affiche les réglages audio dans le profil.
export function ReglagesMusique() {
    const contexte = useContext(ContexteMusique);

    if (!contexte) {
        return null;
    }

    const {options, modifier} = contexte;

    function modifierVolume(variation: number) {
        const nouveauVolume = Math.max(
            5,
            Math.min(100, options.volume + variation),
        );

        modifier({
            ...options,
            volume: nouveauVolume,
        });
    }

    return (
        <View style={styles.ligne}>
            <Text style={styles.texte}>
                Musique
            </Text>

            <Switch
                accessibilityLabel="Musique"
                value={options.active}
                onValueChange={(active) => {
                    modifier({...options, active});
                }}
            />

            {options.active && (
                <>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Baisser le volume"
                        style={styles.bouton}
                        onPress={() => modifierVolume(-5)}
                    >
                        <Text style={styles.signe}>
                            −
                        </Text>
                    </Pressable>

                    <Text style={styles.texte}>
                        {options.volume} %
                    </Text>

                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Monter le volume"
                        style={styles.bouton}
                        onPress={() => modifierVolume(5)}
                    >
                        <Text style={styles.signe}>
                            +
                        </Text>
                    </Pressable>
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    ligne: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 8,
        gap: 6,
    },

    texte: {
        fontFamily: polices.sousTitre,
        color: couleurs.texte,
        fontSize: 16,
    },

    bouton: {
        minWidth: 44,
        minHeight: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },

    signe: {
        fontSize: 24,
        color: couleurs.or,
    },
});