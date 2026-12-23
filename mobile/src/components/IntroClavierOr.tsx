import {useEffect, useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useVideoPlayer, VideoView} from 'expo-video';

const video = require('../../assets/videos/intro-clavier-or.mp4');

export default function IntroClavierOr({onFinish}: {onFinish: () => void}) {
    const {bottom} = useSafeAreaInsets();
    const [termine, setTermine] = useState(false);
    const lecteur = useVideoPlayer(video, player => {
        player.loop = false;
        player.muted = true;
    });

    useEffect(() => {
        if (termine) return;
        const finir = () => setTermine(true);
        const fin = lecteur.addListener('playToEnd', finir);
        const etat = lecteur.addListener('statusChange', ({status}) => {
            if (status === 'error') finir();
        });
        // Ne jamais bloquer l'accès au jeu si la lecture ne démarre pas.
        const secours = setTimeout(finir, 8500);
        if (lecteur.status === 'error') finir();
        else lecteur.play();
        return () => {
            clearTimeout(secours);
            fin.remove();
            etat.remove();
        };
    }, [lecteur, termine]);

    useEffect(() => {
        if (termine) onFinish();
    }, [termine, onFinish]);

    return (
        <View style={styles.fond}>
            <VideoView style={StyleSheet.absoluteFill} player={lecteur}
                contentFit="contain" nativeControls={false} playsInline />
            <Pressable accessibilityRole="button" accessibilityLabel="Passer l’introduction"
                onPress={() => setTermine(true)}
                style={[styles.bouton, {bottom: bottom + 16}]}>
                <Text style={styles.texte}>Passer ›</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    fond: {...StyleSheet.absoluteFillObject, backgroundColor: '#081329', zIndex: 100},
    bouton: {
        position: 'absolute', right: 20, backgroundColor: '#081329DD',
        paddingHorizontal: 18, paddingVertical: 14, borderRadius: 8,
    },
    texte: {color: '#F5C454', fontSize: 16},
});
