import {useEffect, useState} from 'react';
import {StyleSheet} from 'react-native';
import {Image} from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';

import Animated, {FadeIn, FadeOut,} from 'react-native-reanimated';

import {couleurs} from '@/theme/couleurs';

const DUREE_AFFICHAGE = 1000;

export default function AnimationDemarrage() {
    const [visible, setVisible] = useState(true);
    const [animationPrete, setAnimationPrete] = useState(false);

    useEffect(() => {
        if (!animationPrete) return;

        const minuterie = setTimeout(() => {
            setVisible(false);
        }, DUREE_AFFICHAGE);

        return () => clearTimeout(minuterie);
    }, [animationPrete]);

    function demarrerAnimation() {
        if (animationPrete) return;

        setAnimationPrete(true);
        void SplashScreen.hideAsync();
    }

    if (!visible) return null;

    return (
        <Animated.View
            pointerEvents="none"
            exiting={FadeOut.duration(350)}
            style={styles.ecranDemarrage}
            onLayout={demarrerAnimation}
        >
            {animationPrete && (
                <Animated.View
                    entering={FadeIn.duration(450)}
                    style={styles.conteneurLogo}
                >
                    <Image
                        source={require('@/assets/images/logo-clavier-or.webp')}
                        style={styles.logo}
                        contentFit="contain"
                        accessibilityLabel="Clavier d'Or"
                    />
                </Animated.View>
            )}
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    ecranDemarrage: {
        ...StyleSheet.absoluteFill,
        backgroundColor: couleurs.fondSpatial,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
    },

    conteneurLogo: {
        width: '65%',
        maxWidth: 320,
        alignItems: 'center',
    },

    logo: {
        width: '100%',
        height: 140,
    },
});