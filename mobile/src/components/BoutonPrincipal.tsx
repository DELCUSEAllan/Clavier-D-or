import {useState} from 'react';
import {ActivityIndicator, type LayoutChangeEvent, Pressable, StyleSheet, Text, View,} from 'react-native';
import Svg, {Path} from 'react-native-svg';

import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';
import {tailles} from '@/theme/tailles';

type VarianteBouton =
    | 'principal'
    | 'secondaire'
    | 'recompense'
    | 'danger'
    | 'succes';

type BoutonPrincipalProps = {
    libelle: string;
    onPress?: () => void;
    desactive?: boolean;
    chargement?: boolean;
    variante?: VarianteBouton;
    libelleAccessibilite?: string;
};

const variantesBouton = {
    principal: {
        fond: couleurs.fondCommande,
        fondPresse: couleurs.fondCommandePresse,
        bordure: couleurs.bordureCommande,
        reflet: couleurs.refletCommande,
        texte: couleurs.texte,
        repere: couleurs.or,
    },

    secondaire: {
        fond: '#132642',
        fondPresse: '#1C3960',
        bordure: '#4778BA',
        reflet: '#8AB8FF',
        texte: '#CDE0FF',
        repere: '#6DA3FF',
    },

    recompense: {
        fond: '#302715',
        fondPresse: '#49391B',
        bordure: '#C99B3C',
        reflet: '#FFE29A',
        texte: couleurs.or,
        repere: couleurs.or,
    },

    danger: {
        fond: '#301820',
        fondPresse: '#4A202C',
        bordure: '#D74B65',
        reflet: '#FF9AAA',
        texte: '#FF8297',
        repere: '#FF7185',
    },

    succes: {
        fond: '#10352D',
        fondPresse: '#185044',
        bordure: '#32B88C',
        reflet: '#8AF6D2',
        texte: '#49DDAA',
        repere: '#49DDAA',
    },
} as const;

function construireContourBouton(
    largeur: number,
    hauteur: number,
): string {
    const biseau = Math.min(13, largeur / 4, hauteur / 3);
    const marge = 1;

    return [
        `M ${biseau} ${marge}`,
        `H ${largeur - marge}`,
        `V ${hauteur - biseau}`,
        `L ${largeur - biseau} ${hauteur - marge}`,
        `H ${marge}`,
        `V ${biseau}`,
        'Z',
    ].join(' ');
}

export default function BoutonPrincipal({
                                            libelle,
                                            onPress,
                                            desactive = false,
                                            chargement = false,
                                            variante = 'principal',
                                            libelleAccessibilite,
                                        }: BoutonPrincipalProps) {
    const [dimensions, setDimensions] = useState({
        largeur: 0,
        hauteur: 0,
    });

    const {largeur, hauteur} = dimensions;

    const estDesactive = desactive || chargement || !onPress;

    const apparence = variantesBouton[variante];

    function mesurerDimensionsBouton(
        evenement: LayoutChangeEvent,
    ) {
        const {width, height} = evenement.nativeEvent.layout;

        setDimensions((dimensionsActuelles) => {
            if (
                dimensionsActuelles.largeur === width &&
                dimensionsActuelles.hauteur === height
            ) {
                return dimensionsActuelles;
            }

            return {
                largeur: width,
                hauteur: height,
            };
        });
    }

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={libelleAccessibilite ?? libelle}
            accessibilityState={{
                disabled: estDesactive,
                busy: chargement,
            }}
            disabled={estDesactive}
            onPress={onPress}
            onLayout={mesurerDimensionsBouton}
            style={({pressed}) => [
                styles.bouton,
                pressed && !estDesactive && styles.boutonPresse,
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
                                                ? apparence.fondPresse
                                                : apparence.fond
                                    }
                                    stroke={
                                        estDesactive
                                            ? couleurs.bordure
                                            : apparence.bordure
                                    }
                                    strokeWidth={1.5}
                                />

                                {!estDesactive && (
                                    <Path
                                        d={`M 22 5 H ${Math.min(
                                            72,
                                            largeur / 2,
                                        )}`}
                                        stroke={apparence.reflet}
                                        strokeWidth={1.5}
                                    />
                                )}
                            </Svg>
                        </View>
                    )}

                    <View
                        style={[
                            styles.repere,
                            {backgroundColor: apparence.repere},
                            estDesactive && styles.repereDesactive,
                        ]}
                    />

                        {chargement ? (
                            <ActivityIndicator
                                size="small"
                                color={apparence.texte}
                            />
                        ) : (
                            <Text
                                style={[
                                    styles.texte,
                                    {color: apparence.texte},
                                    estDesactive && styles.texteDesactive,
                                ]}
                            >
                                {libelle}
                            </Text>
                        )}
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
    },

    repereDesactive: {
        backgroundColor: couleurs.inactif,
    },

    texte: {
        fontFamily: polices.bouton,
        fontSize: tailles.bouton,
        letterSpacing: 0.7,
        textAlign: 'center',
    },

    texteDesactive: {
        color: couleurs.inactif,
    },
});