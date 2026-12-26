import {DarkTheme, DefaultTheme, Stack, ThemeProvider,} from 'expo-router';

import {useFonts} from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

import {StyleSheet, View} from 'react-native';

import {Musique} from '@/components/multimedia/Musique';
import HalosFond from '@/components/commun/HalosFond';

import {SessionProvider, useSession,} from '@/contexts/SessionContext';

import {useColorScheme} from '@/hooks/use-color-scheme';

import {couleurs} from '@/theme/couleurs';
import {fichiersPolices} from '@/theme/polices';

void SplashScreen.preventAutoHideAsync();

const themeClair = {
    ...DefaultTheme,
    colors: {
        ...DefaultTheme.colors,
        background: 'transparent',
    },
};

const themeSombre = {
    ...DarkTheme,
    colors: {
        ...DarkTheme.colors,
        background: 'transparent',
    },
};

function NavigationApplication() {
    const {session} = useSession();

    const estConnecte = session !== null;

    return (
        <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: {
                    backgroundColor: 'transparent',
                },
            }}
        >
            <Stack.Protected guard={!estConnecte}>
                <Stack.Screen name="connexion"/>
                <Stack.Screen name="inscription"/>
                <Stack.Screen name="mot-de-passe-oublie"/>
            </Stack.Protected>

            <Stack.Protected guard={estConnecte}>
                <Stack.Screen name="(onglets)"/>
                <Stack.Screen name="choix-role"/>
                <Stack.Screen name="partie/[id]"/>
                <Stack.Screen name="historique"/>
            </Stack.Protected>
        </Stack>
    );
}

export default function RootLayout() {
    const colorScheme = useColorScheme();

    const [policesChargees, erreurPolices] =
        useFonts(fichiersPolices);

    if (!policesChargees && !erreurPolices) {
        return null;
    }

    return (
        <SessionProvider>
            <ThemeProvider
                value={
                    colorScheme === 'dark'
                        ? themeSombre
                        : themeClair
                }
            >
                <View style={styles.racine}>
                    <HalosFond/>
                    <Musique>
                        <NavigationApplication/>
                    </Musique>
                </View>
            </ThemeProvider>
        </SessionProvider>
    );
}

const styles = StyleSheet.create({
    racine: {
        flex: 1,
        backgroundColor: couleurs.fondSpatial,
    },
});
