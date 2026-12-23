import {useEffect, useState} from 'react';

import {Platform, Pressable, StyleSheet, Text,} from 'react-native';

import {useSafeAreaInsets} from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';

import {useVideoPlayer, type VideoPlayer, VideoView,} from 'expo-video';

import Animated, {FadeOut} from 'react-native-reanimated';

import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';

const videoDemarrage = require('../../assets/videos/intro-clavier-or.mp4');

const DUREE_SECURITE = 8500;

type AnimationDemarrageProps = {
    volume: number;
    terminer: () => void;
};

function activerSonLecteur(
    lecteur: VideoPlayer,
    volume: number,
) {
    lecteur.volume = volume;
    lecteur.muted = false;
}

export default function AnimationDemarrage({
                                               volume,
                                               terminer,
                                           }: AnimationDemarrageProps) {
    const margesSecurite = useSafeAreaInsets();

    const [attenteSon, setAttenteSon] = useState(
        Platform.OS === 'web' && volume > 0,
    );

    // Configure le lecteur directement lors de sa création.
    const lecteur = useVideoPlayer(
        videoDemarrage,
        (player) => {
            player.loop = false;
            player.volume = volume;
            player.muted = Platform.OS === 'web' || volume === 0;
        },
    );

    useEffect(() => {
        void SplashScreen.hideAsync();

        const finVideo = lecteur.addListener(
            'playToEnd',
            terminer,
        );

        const etatVideo = lecteur.addListener(
            'statusChange',
            ({status, error}) => {
                if (status === 'error') {
                    console.warn(
                        'Erreur de lecture de la vidéo :',
                        error,
                    );

                    terminer();
                }
            },
        );

        // Évite de bloquer le joueur si la vidéo ne démarre pas.
        const minuterie = setTimeout(
            terminer,
            DUREE_SECURITE,
        );

        lecteur.play();

        return () => {
            clearTimeout(minuterie);
            finVideo.remove();
            etatVideo.remove();
        };
    }, [lecteur, terminer]);

    function activerSon() {
        activerSonLecteur(lecteur, volume);
        setAttenteSon(false);
    }

    return (
        <Animated.View
            exiting={FadeOut.duration(350)}
            style={styles.ecranDemarrage}
        >
            <VideoView
                player={lecteur}
                style={styles.video}
                contentFit="cover"
                nativeControls={false}
                playsInline
            />

            {attenteSon && (
                <Pressable
                    accessibilityRole="button"
                    onPress={activerSon}
                    style={styles.boutonSon}
                >
                    <Text style={styles.texte}>
                        Activer le son ›
                    </Text>
                </Pressable>
            )}

            <Pressable
                accessibilityRole="button"
                accessibilityLabel="Passer l'introduction"
                onPress={terminer}
                style={[
                    styles.boutonPasser,
                    {bottom: margesSecurite.bottom + 20},
                ]}
            >
                <Text style={styles.texte}>
                    Passer ›
                </Text>
            </Pressable>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    ecranDemarrage: {
        ...StyleSheet.absoluteFill,
        backgroundColor: couleurs.fondSpatial,
        zIndex: 1000,
    },

    video: {
        width: '100%',
        height: '100%',
    },

    boutonSon: {
        position: 'absolute',
        bottom: '16%',
        alignSelf: 'center',
    },

    boutonPasser: {
        position: 'absolute',
        right: 24,
    },

    texte: {
        fontFamily: polices.sousTitre,
        fontSize: 16,
        color: couleurs.or,
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: 'rgba(7, 15, 30, 0.75)',
        borderRadius: 6,
    },
});