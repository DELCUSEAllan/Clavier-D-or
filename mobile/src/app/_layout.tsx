import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StyleSheet, View } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import HalosFond from '@/components/HalosFond';
import { SessionProvider } from '@/context/SessionContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

void SplashScreen.preventAutoHideAsync();

const themeClair = {
    ...DefaultTheme,
    colors: { ...DefaultTheme.colors, background: 'transparent' },
};

const themeSombre = {
    ...DarkTheme,
    colors: { ...DarkTheme.colors, background: 'transparent' },
};

export default function RootLayout() {
    const colorScheme = useColorScheme();

    return (
        <SessionProvider>
            <ThemeProvider value={colorScheme === 'dark' ? themeSombre : themeClair}>
                <View style={styles.racine}>
                    <HalosFond />
                    <Stack
                        screenOptions={{
                            headerShown: false,
                            contentStyle: { backgroundColor: 'transparent' },
                        }}
                    />
                    <AnimatedSplashOverlay />
                </View>
            </ThemeProvider>
        </SessionProvider>
    );
}

const styles = StyleSheet.create({
    racine: {
        flex: 1,
        backgroundColor: '#101014',
    },
});