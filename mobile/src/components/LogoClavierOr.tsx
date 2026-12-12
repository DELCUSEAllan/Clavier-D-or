import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

export default function LogoClavierOr() {
    return (
        <Image
            source={require('../../assets/images/logo-clavier-or.webp')}
            style={styles.logo}
            contentFit="contain"
            contentPosition="left"
            accessibilityLabel="Le Clavier d’Or"
        />
    );
}

const styles = StyleSheet.create({
    logo: {
        width: 110,
        height: 40,
        alignSelf: 'flex-start',
    },
});