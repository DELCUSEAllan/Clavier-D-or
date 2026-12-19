import {Tabs, useIsFocused} from 'expo-router';
import type {PropsWithChildren} from 'react';
import {Platform, StyleSheet, View} from 'react-native';

import IconeOnglet from '@/components/IconeOnglet';

function ConteneurOngletWeb({children}: PropsWithChildren) {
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

export default function OngletsLayout() {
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
                tabBarActiveTintColor: '#E8B84A',
                tabBarInactiveTintColor: '#A1A1AA',
                tabBarStyle: {
                    backgroundColor: '#101014',
                    borderTopColor: '#26262B',
                },
                tabBarLabelStyle: {
                    fontWeight: '600',
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Accueil',
                    tabBarIcon: ({size, focused}) => (
                        <IconeOnglet
                            nom="accueil"
                            taille={size}
                            couleur={focused ? '#E8B84A' : '#A1A1AA'}
                            actif={focused}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="progression"
                options={{
                    title: 'Progression',
                    tabBarIcon: ({size, focused}) => (
                        <IconeOnglet
                            nom="progression"
                            taille={size}
                            couleur={focused ? '#E8B84A' : '#A1A1AA'}
                            actif={focused}
                        />
                    ),
                }}
            />

            <Tabs.Screen
                name="profil"
                options={{
                    title: 'Profil',
                    tabBarIcon: ({size, focused}) => (
                        <IconeOnglet
                            nom="profil"
                            taille={size}
                            couleur={focused ? '#E8B84A' : '#A1A1AA'}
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
});