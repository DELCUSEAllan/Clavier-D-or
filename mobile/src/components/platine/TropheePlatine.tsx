import {useState} from 'react';
import ScenePlatine from './ScenePlatine';
import {Image, PanResponder, Pressable, StyleSheet, Text, View} from 'react-native';
import {polices} from '@/theme/polices';
import {couleurs} from '@/theme/couleurs';

function Illustration() {
    return (
        <Image
            source={require('../../../assets/trophees/platine.png')}
            resizeMode="contain"
            style={{
                width: '100%',
                height: '100%',
            }}
            accessibilityLabel="Trophée platine du Clavier d’or, 55 000 points"
        />
    );
}

// Ces mesures ne servent qu'aux événements tactiles.
// React n'a besoin de redessiner la scène que lorsque l'angle change.
function creerRotation(tourner: (variation: number) => void) {
    let largeur = 1;
    let dernierDx = 0;

    const geste = PanResponder.create({
        // Laisser le défilement vertical à l'écran parent.
        onMoveShouldSetPanResponder: (_, {dx, dy}) =>
            Math.abs(dx) > 5 && Math.abs(dx) > Math.abs(dy),
        onPanResponderGrant: () => {
            dernierDx = 0;
        },
        onPanResponderMove: (_, {dx}) => {
            // dx est cumulé depuis le début du geste. On ajoute seulement
            // la distance parcourue depuis le mouvement précédent.
            const distance = dx - dernierDx;
            dernierDx = dx;
            tourner(distance * 2 * Math.PI / largeur);
        },
    });

    return {
        handlers: geste.panHandlers,
        mesurer(valeur: number) {
            largeur = Math.max(1, valeur);
        },
    };
}

export default function TropheePlatine() {
    const [en3D, setEn3D] = useState(false);
    const [angle, setAngle] = useState(0);

    // Garder le même gestionnaire pendant toute la durée du geste.
    const [rotation] = useState(() =>
        creerRotation(variation => setAngle(precedent => precedent + variation))
    );

    return (
        <View style={styles.bloc}>
            <View
                style={styles.cadre}
                onLayout={e => rotation.mesurer(e.nativeEvent.layout.width)}
            >
                {en3D ? (
                    <>
                        <ScenePlatine angle={angle} />
                        <View
                            style={StyleSheet.absoluteFill}
                            {...rotation.handlers}
                        />
                    </>
                ) : (
                    <Illustration />
                )}
            </View>

            <Pressable
                accessibilityRole="button"
                style={styles.bouton}
                onPress={() => {
                    setAngle(0);
                    setEn3D(!en3D);
                }}
            >
                <Text style={styles.texte}>
                    {en3D ? 'Retour au visuel' : 'Explorer en 3D'}
                </Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    bloc: {width: '100%', maxWidth: 480, alignSelf: 'center'},
    cadre: {width: '100%', aspectRatio: 1, overflow: 'hidden'},
    bouton: {minHeight: 48, justifyContent: 'center', alignItems: 'center'},
    texte: {fontFamily: polices.sousTitre, color: couleurs.or, fontSize: 16},
});
