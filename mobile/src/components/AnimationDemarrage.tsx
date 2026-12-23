import {useEffect, useState} from 'react';
import {Pressable, StyleSheet, Text} from 'react-native';

import * as SplashScreen from 'expo-splash-screen';
import {useVideoPlayer, VideoView} from 'expo-video';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import Animated, {FadeOut} from 'react-native-reanimated';

import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';

const videoDemarrage = require('@/assets/videos/intro-clavier-or.mp4');

const DUREE_SECURITE = 8500;

export default function AnimationDemarrage() {
    const [visible, setVisible] = useState(true);

    const margesSecurite = useSafeAreaInsets();

    const lecteur = useVideoPlayer(videoDemarrage, (player) => {
        player.loop = false;
        player.muted = true;
    });

    useEffect(() => {
        if (!visible) return;

        // Ferme l'animation lorsque la vidéo est terminée.
        const finVideo = lecteur.addListener('playToEnd', () => {
            setVisible(false);
        });

        // Permet d'accéder au jeu même si la vidéo est illisible.
        const etatVideo = lecteur.addListener(
            'statusChange',
            ({status}) => {
                if (status === 'error') {
                    setVisible(false);
                }
            },
        );

        // Évite de bloquer l'application en cas de problème de lecture.
        const minuterie = setTimeout(() => {
            setVisible(false);
        }, DUREE_SECURITE);

        void SplashScreen.hideAsync();

        lecteur.play();

        return () => {
            clearTimeout(minuterie);
            finVideo.remove();
            etatVideo.remove();
            lecteur.pause();
        };
    }, [lecteur, visible]);

    if (!visible) return null;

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

            <Pressable
                accessibilityRole="button"
                accessibilityLabel="Passer l'introduction"
                onPress={() => setVisible(false)}
                style={[
                    styles.boutonPasser,
                    {bottom: margesSecurite.bottom + 20},
                ]}
            >
                <Text style={styles.textePasser}>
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

    boutonPasser: {
        position: 'absolute',
        right: 24,
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: 'rgba(7, 15, 30, 0.75)',
        borderWidth: 1,
        borderColor: couleurs.bordurePanneau,
        borderRadius: 6,
    },

    textePasser: {
        color: couleurs.or,
        fontFamily: polices.sousTitre,
        fontSize: 15,
        letterSpacing: 0.5,
    },
});