import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';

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
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons
                            name={focused ? 'home' : 'home-outline'}
                            size={size}
                            color={focused ? '#E8B84A' : '#A1A1AA'}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="progression"
                options={{
                    title: 'Progression',
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons
                            name={focused ? 'stats-chart' : 'stats-chart-outline'}
                            size={size}
                            color={focused ? '#E8B84A' : '#A1A1AA'}
                        />
                    ),
                }}
            />
            <Tabs.Screen
                name="profil"
                options={{
                    title: 'Profil',
                    tabBarIcon: ({ color, size, focused }) => (
                        <Ionicons
                            name={focused ? 'person' : 'person-outline'}
                            size={size}
                            color={focused ? '#E8B84A' : '#A1A1AA'}
                        />
                    ),
                }}
            />
        </Tabs>
    );
}