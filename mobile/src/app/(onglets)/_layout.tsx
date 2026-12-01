import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import IconeOnglet from '@/components/IconeOnglet';

export default function OngletsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#E8B84A',
                tabBarInactiveTintColor: '#A1A1AA',
                tabBarStyle: {
                    backgroundColor: '#101014',
                    borderTopColor: '#26262B',
                },
                tabBarLabelStyle: { fontWeight: '600' },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Accueil',
                    tabBarIcon: ({ size, focused }) => (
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
                    tabBarIcon: ({ size, focused }) => (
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
                    tabBarIcon: ({ size, focused }) => (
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