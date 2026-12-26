import {type ReactNode, useState} from 'react';
import {type LayoutChangeEvent, type StyleProp, StyleSheet, View, type ViewStyle,} from 'react-native';

import Svg, {Path} from 'react-native-svg';

import {couleurs} from '@/theme/couleurs';

type PanneauSpatialProps = {
    children: ReactNode;
    style?: StyleProp<ViewStyle>;
    couleurAccent?: string;
    principal?: boolean;
    libelleAccessibilite?: string;
};

function construireContourPanneau(
    largeur: number,
    hauteur: number,
): string {
    const biseau = Math.min(16, largeur / 5, hauteur / 4);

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

export default function PanneauSpatial({
                                           children,
                                           style,
                                           couleurAccent = couleurs.bleu,
                                           principal = false,
                                           libelleAccessibilite,
                                       }: PanneauSpatialProps) {
    const [dimensions, setDimensions] = useState({
        largeur: 0,
        hauteur: 0,
    });

    const {largeur, hauteur} = dimensions;

    function mesurerDimensionsPanneau(
        evenement: LayoutChangeEvent,
    ) {
        const {width, height} = evenement.nativeEvent.layout;

        setDimensions((actuelles) => {
            if (
                actuelles.largeur === width &&
                actuelles.hauteur === height
            ) {
                return actuelles;
            }

            return {
                largeur: width,
                hauteur: height,
            };
        });
    }

    return (
        <View
            style={[styles.panneau, style]}
            onLayout={mesurerDimensionsPanneau}
            accessible={libelleAccessibilite !== undefined}
            accessibilityLabel={libelleAccessibilite}
        >
            {largeur > 0 && hauteur > 0 && (
                <View
                    pointerEvents="none"
                    style={StyleSheet.absoluteFill}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                >
                    <Svg width={largeur} height={hauteur}>
                        <Path
                            d={construireContourPanneau(
                                largeur,
                                hauteur,
                            )}
                            fill={couleurs.fondPanneau}
                            fillOpacity={0.88}
                            stroke={
                                principal
                                    ? couleurAccent
                                    : couleurs.bordurePanneau
                            }
                            strokeOpacity={principal ? 0.8 : 1}
                            strokeWidth={1.2}
                        />

                        <Path
                            d={`
                                M 1 32
                                V 16
                                L 16 1
                                H ${Math.min(54, largeur / 3)}
                            `}
                            fill="none"
                            stroke={couleurAccent}
                            strokeWidth={2}
                        />

                        <Path
                            d={`
                                M ${largeur - 32} ${hauteur - 1}
                                H ${largeur - 16}
                                L ${largeur - 1} ${hauteur - 16}
                                V ${hauteur - 32}
                            `}
                            fill="none"
                            stroke={couleurAccent}
                            strokeOpacity={0.7}
                            strokeWidth={1.5}
                        />

                        {[0, 1, 2].map((index) => (
                            <Path
                                key={index}
                                d={`
                                    M ${largeur - 15 - index * 6} 9
                                    l -3 5
                                `}
                                stroke={couleurAccent}
                                strokeOpacity={0.6}
                                strokeWidth={1.5}
                            />
                        ))}
                    </Svg>
                </View>
            )}

            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    panneau: {
        position: 'relative',
        padding: 18,
    },
});