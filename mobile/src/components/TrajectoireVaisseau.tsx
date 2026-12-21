import {useState} from 'react';
import {type LayoutChangeEvent, StyleSheet, View,} from 'react-native';

import Svg, {Circle, G, Line, Path,} from 'react-native-svg';

import {couleurs} from '@/theme/couleurs';

type TrajectoireVaisseauProps = {
    progression: number;
    couleur?: string;
    libelleAccessibilite?: string;
};

function limiterPourcentageProgression(
    progression: number,
): number {
    if (!Number.isFinite(progression)) {
        return 0;
    }

    return Math.max(0, Math.min(100, progression));
}

function IconeVaisseau() {
    return (
        <G>
            {/* Réacteurs */}
            <Path
                d="M -12 -5 L -28 -3 L -12 -1 Z"
                fill="#287DFF"
                opacity={0.7}
            />

            <Path
                d="M -12 1 L -28 3 L -12 5 Z"
                fill="#287DFF"
                opacity={0.7}
            />

            <Path
                d="M -12 -4 L -22 -3 L -12 -2 Z"
                fill="#B5EDFF"
            />

            <Path
                d="M -12 2 L -22 3 L -12 4 Z"
                fill="#B5EDFF"
            />

            {/* Ailes */}
            <Path
                d="M -9 -3 L -14 -12 L -5 -10 L 7 -3 Z"
                fill="#627DAD"
                stroke="#A3C5F5"
                strokeWidth={0.7}
            />

            <Path
                d="M -9 3 L -14 12 L -5 10 L 7 3 Z"
                fill="#627DAD"
                stroke="#A3C5F5"
                strokeWidth={0.7}
            />

            {/* Coque */}
            <Path
                d="M -13 -5 L 3 -5 L 17 0 L 3 5 L -13 5 L -9 0 Z"
                fill="#E0EAFA"
                stroke="#FFFFFF"
                strokeWidth={0.7}
            />

            {/* Partie inférieure de la coque */}
            <Path
                d="M -9 0 L 17 0 L 3 5 L -13 5 Z"
                fill="#9BACCA"
            />

            {/* Cockpit */}
            <Path
                d="M -2 -3 L 4 -3 L 10 0 L 4 3 L -2 3 Z"
                fill="#194E9A"
            />

            <Path
                d="M 0 -2 L 4 -2 L 7 0 L 0 0 Z"
                fill="#75D5FF"
            />

            {/* Marquages dorés */}
            <Path
                d="M -9 -8 L -5 -7 M -9 8 L -5 7"
                stroke={couleurs.or}
                strokeWidth={1.8}
            />
        </G>
    );
}

export default function TrajectoireVaisseau({
                                                progression,
                                                couleur = couleurs.or,
                                                libelleAccessibilite = 'Progression du score global',
                                            }: TrajectoireVaisseauProps) {
    const [largeur, setLargeur] = useState(0);

    const pourcentage = limiterPourcentageProgression(
        progression,
    );

    const margeHorizontale = 29;

    const debutTrajectoire = margeHorizontale;
    const finTrajectoire = largeur - margeHorizontale;

    const positionVaisseau =
        debutTrajectoire +
        (finTrajectoire - debutTrajectoire) *
        (pourcentage / 100);

    function mesurerLargeurTrajectoire(
        evenement: LayoutChangeEvent,
    ) {
        setLargeur(evenement.nativeEvent.layout.width);
    }

    return (
        <View
            style={styles.conteneur}
            onLayout={mesurerLargeurTrajectoire}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={libelleAccessibilite}
            accessibilityValue={{
                min: 0,
                max: 100,
                now: Math.round(pourcentage),
            }}
        >
            {largeur >= 60 && (
                <Svg width={largeur} height={46}>
                    <Line
                        x1={debutTrajectoire}
                        y1={23}
                        x2={finTrajectoire}
                        y2={23}
                        stroke={couleurs.bordurePanneau}
                        strokeWidth={3}
                    />

                    <Line
                        x1={debutTrajectoire}
                        y1={23}
                        x2={positionVaisseau}
                        y2={23}
                        stroke={couleur}
                        strokeWidth={3}
                    />

                    {Array.from({length: 11}, (_, index) => {
                        const position =
                            debutTrajectoire +
                            (finTrajectoire - debutTrajectoire) *
                            (index / 10);

                        const atteint = index * 10 <= pourcentage;

                        return (
                            <Line
                                key={index}
                                x1={position}
                                y1={index % 5 === 0 ? 13 : 17}
                                x2={position}
                                y2={index % 5 === 0 ? 33 : 29}
                                stroke={
                                    atteint
                                        ? couleur
                                        : couleurs.bordurePanneau
                                }
                                strokeWidth={1}
                                opacity={0.75}
                            />
                        );
                    })}

                    <Circle
                        cx={finTrajectoire}
                        cy={23}
                        r={5}
                        fill={couleurs.fondSpatial}
                        stroke={couleur}
                        strokeWidth={1.5}
                    />

                    <G transform={`translate(${positionVaisseau}, 23)`}>
                        <IconeVaisseau/>
                    </G>
                </Svg>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    conteneur: {
        width: '100%',
        height: 46,
        justifyContent: 'center',
    },
});