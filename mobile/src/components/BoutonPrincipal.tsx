import {useState} from 'react';

import {type LayoutChangeEvent, Pressable, StyleSheet, Text, View,} from 'react-native';

import Svg, {Path} from 'react-native-svg';

import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';
import {tailles} from '@/theme/tailles';

type BoutonPrincipalProps = {
    libelle: string;
    onPress?: () => void;
    desactive?: boolean;
};

type DimensionsBouton = {
    largeur: number;
    hauteur: number;
};

const TAILLE_BISEAU = 14;

function construireContourBouton(
    largeur: number,
    hauteur: number,
): string {
    const biseau = Math.min(
        TAILLE_BISEAU,
        largeur / 4,
        hauteur / 3,
    );

    return [
        `M ${biseau} 1`,
        `H ${largeur - 1}`,
        `V ${hauteur - biseau}`,
        `L ${largeur - biseau} ${hauteur - 1}`,
        'H 1',
        `V ${biseau}`,
        'Z',
    ].join(' ');
}

export default function BoutonPrincipal({
                                            libelle,
                                            onPress,
                                            desactive = false,
                                        }: BoutonPrincipalProps) {
    const [dimensions, setDimensions] =
        useState<DimensionsBouton>({
            largeur: 0,
            hauteur: 0,
        });

    const estDesactive = desactive || !onPress;

    function recupererDimensionsBouton(
        evenement: LayoutChangeEvent,
    ) {
        const {width, height} = evenement.nativeEvent.layout;

        setDimensions({
            largeur: width,
            hauteur: height,
        });
    }

    const {largeur, hauteur} = dimensions;

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityState={{disabled: estDesactive}}
            disabled={estDesactive}
            onPress={onPress}
            onLayout={recupererDimensionsBouton}
            style={({pressed}) => [
                styles.bouton,
                pressed && styles.boutonPresse,
            ]}
        >
            {({pressed}) => (
                <>
                    {largeur > 0 && hauteur > 0 && (
                        <View
                            pointerEvents="none"
                            style={StyleSheet.absoluteFill}
                        >
                            <Svg
                                width={largeur}
                                height={hauteur}
                            >
                                <Path
                                    d={construireContourBouton(
                                        largeur,
                                        hauteur,
                                    )}
                                    fill={
                                        estDesactive
                                            ? couleurs.carte
                                            : pressed
                                                ? couleurs.fondCommandePresse
                                                : couleurs.fondCommande
                                    }
                                    stroke={
                                        estDesactive
                                            ? couleurs.bordure
                                            : couleurs.bordureCommande
                                    }
                                    strokeWidth={1.5}
                                />

                                {!estDesactive && (
                                    <Path
                                        d={`M 22 5 H ${Math.min(
                                            72,
                                            largeur / 2,
                                        )}`}
                                        stroke={couleurs.refletCommande}
                                        strokeWidth={1.5}
                                    />
                                )}
                            </Svg>
                        </View>
                    )}

                    <View
                        style={[
                            styles.repere,
                            estDesactive && styles.repereDesactive,
                        ]}
                    />

                    <Text
                        style={[
                            styles.texte,
                            estDesactive && styles.texteDesactive,
                        ]}
                    >
                        {libelle}
                    </Text>
                </>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    bouton: {
        minHeight: 58,
        paddingHorizontal: 32,
        paddingVertical: 15,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },

    boutonPresse: {
        transform: [{scale: 0.98}],
    },

    repere: {
        position: 'absolute',
        left: 13,
        width: 3,
        height: 18,
        backgroundColor: couleurs.or,
    },

    repereDesactive: {
        backgroundColor: couleurs.inactif,
    },

    texte: {
        color: couleurs.texte,
        fontFamily: polices.bouton,
        fontSize: tailles.bouton,
        letterSpacing: 0.7,
        textAlign: 'center',
    },

    texteDesactive: {
        color: couleurs.inactif,
    },
});