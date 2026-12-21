import {useEffect, useState} from 'react';
import {Animated, type ColorValue, Image, Platform, StyleSheet, View,} from 'react-native';

import {couleurs} from '@/theme/couleurs';

const iconesNavigation = {
    accueil: require('../../assets/images/navigation/accueil.png'),
    progression: require('../../assets/images/navigation/progression.png'),
    profil: require('../../assets/images/navigation/profil.png'),
} as const;

export type IconeOngletProps = {
    nom: keyof typeof iconesNavigation;
    taille: number;
    couleur: ColorValue | null;
    actif: boolean;
};

export default function IconeOnglet({
                                        nom,
                                        taille,
                                        couleur,
                                        actif,
                                    }: IconeOngletProps) {
    const [animationSelection] = useState(
        () => new Animated.Value(actif ? 1 : 0),
    );

    useEffect(() => {
        const animation = Animated.timing(
            animationSelection,
            {
                toValue: actif ? 1 : 0,
                duration: 180,
                useNativeDriver: Platform.OS !== 'web',
            },
        );

        animation.start();

        return () => animation.stop();
    }, [actif, animationSelection]);

    const agrandissementIcone = animationSelection.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 1.12],
    });

    const deplacementVertical = animationSelection.interpolate({
        inputRange: [0, 1],
        outputRange: [0, -2],
    });

    return (
        <View
            style={styles.conteneur}
            pointerEvents="none"
            accessible={false}
        >
            <Animated.View
                style={[
                    styles.indicateur,
                    {
                        opacity: animationSelection,
                    },
                ]}
            />

            <Animated.View
                style={[
                    styles.halo,
                    {
                        opacity: animationSelection,
                    },
                ]}
            />

            <Animated.View
                style={{
                    transform: [
                        {scale: agrandissementIcone},
                        {translateY: deplacementVertical},
                    ],
                }}
            >
                <Image
                    source={iconesNavigation[nom]}
                    resizeMode="contain"
                    accessible={false}
                    style={{
                        width: taille,
                        height: taille,
                        tintColor: couleur ?? couleurs.inactif,
                    }}
                />
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    conteneur: {
        width: 68,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },

    indicateur: {
        position: 'absolute',
        top: 0,
        width: 42,
        height: 3,
        backgroundColor: couleurs.or,
        transform: [{skewX: '-30deg'}],
        shadowColor: couleurs.or,
        shadowOpacity: 0.8,
        shadowRadius: 6,
        shadowOffset: {
            width: 0,
            height: 0,
        },
    },

    halo: {
        position: 'absolute',
        width: 46,
        height: 36,
        backgroundColor: 'rgba(232, 184, 74, 0.07)',
        borderRadius: 24,
    },
});