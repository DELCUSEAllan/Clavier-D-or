import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

export default function HalosFond() {
    return (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <LinearGradient
                colors={['rgba(31, 105, 255, 0.16)', 'rgba(31, 105, 255, 0)']}
                locations={[0, 0.44]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
            />
            <LinearGradient
                colors={['rgba(232, 184, 74, 0.12)', 'rgba(232, 184, 74, 0)']}
                locations={[0, 0.36]}
                start={{ x: 1, y: 1 }}
                end={{ x: 0, y: 0 }}
                style={StyleSheet.absoluteFill}
            />
        </View>
    );
}