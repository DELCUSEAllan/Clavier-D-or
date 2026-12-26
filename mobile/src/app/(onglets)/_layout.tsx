import {Tabs, useIsFocused} from 'expo-router';
import type {PropsWithChildren} from 'react';
import {Platform, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {LinearGradient} from 'expo-linear-gradient';

import IconeOnglet from '@/components/navigation/IconeOnglet';

import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';

const TAILLE_ICONE_NAVIGATION = 28;
const HAUTEUR_BARRE_NAVIGATION = 76;

function ConteneurOngletWeb({
                                children,
                            }: PropsWithChildren) {
    const estOngletActif = useIsFocused();

    return (
        <View
            style={[
                styles.conteneur,
                !estOngletActif && styles.ongletMasque,
            ]}
        >
            {children}
        </View>
    );
}

function FondBarreNavigation() {
    return (
        <View
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
        >
            <LinearGradient
                colors={[
                    couleurs.fondPanneau,
                    couleurs.fondSpatial,
                ]}
                start={{x: 0, y: 0}}
                end={{x: 0, y: 1}}
                style={StyleSheet.absoluteFill}
            />

            <View style={styles.bordureSuperieure}/>
        </View>
    );
}

export default function OngletsLayout() {
    const margesSecurite = useSafeAreaInsets();

    return (
        <Tabs
            screenLayout={
                Platform.OS === 'web'
                    ? ({children}) => (
                        <ConteneurOngletWeb>
                            {children}
                        </ConteneurOngletWeb>
                    )
                    : undefined
            }
            screenOptions={{
                headerShown: false,
                animation: 'none',

                tabBarActiveTintColor: couleurs.or,
                tabBarInactiveTintColor: '#9EAFCA',

                tabBarHideOnKeyboard: true,
                tabBarLabelPosition: 'below-icon',

                tabBarBackground: () => (
                    <FondBarreNavigation/>
                ),

                tabBarStyle: {
                    height:
                        HAUTEUR_BARRE_NAVIGATION +
                        margesSecurite.bottom,

                    paddingTop: 4,
                    paddingBottom: margesSecurite.bottom + 8,
                    backgroundColor: 'transparent',
                    borderTopWidth: 0,
                    elevation: 0,
                },

                tabBarItemStyle: {
                    paddingVertical: 2,
                },

                tabBarIconStyle: {
                    width: 68,
                    height: 44,
                },

                tabBarLabelStyle: {
                    fontFamily: polices.sousTitre,
                    fontSize: 13,
                    letterSpacing: 0.4,
                    marginTop: 2,
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Accueil',
                    tabBarAccessibilityLabel: 'Accueil',
                    tabBarIcon: ({focused, color}) => (
                        <IconeOnglet
                            nom="accueil"
                            taille={TAILLE_ICONE_NAVIGATION}
                            couleur={color}
                            actif={focused}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="progression"
                options={{
                    title: 'Progression',
                    tabBarAccessibilityLabel: 'Progression',
                    tabBarIcon: ({focused, color}) => (
                        <IconeOnglet
                            nom="progression"
                            taille={TAILLE_ICONE_NAVIGATION}
                            couleur={color}
                            actif={focused}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="profil"
                options={{
                    title: 'Profil',
                    tabBarAccessibilityLabel: 'Profil',
                    tabBarIcon: ({focused, color}) => (
                        <IconeOnglet
                            nom="profil"
                            taille={TAILLE_ICONE_NAVIGATION}
                            couleur={color}
                            actif={focused}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    conteneur: {
        flex: 1,
    },

    ongletMasque: {
        display: 'none',
    },

    bordureSuperieure: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 1,
        backgroundColor: couleurs.bordurePanneau,
    },
});