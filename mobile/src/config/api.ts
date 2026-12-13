import Constants from 'expo-constants';
import { Platform } from 'react-native';

export function obtenirAdresseApi(): string {
    const adresse = process.env.EXPO_PUBLIC_API_URL;

    if (!adresse) {
        throw new Error('L’adresse de l’API n’est pas configurée.');
    }

    const url = new URL(adresse);

    if (
        __DEV__ &&
        Platform.OS !== 'web' &&
        ['localhost', '127.0.0.1'].includes(url.hostname)
    ) {
        const adresseExpo = Constants.expoConfig?.hostUri;

        if (!adresseExpo) {
            throw new Error('Impossible de détecter l’adresse du serveur Expo.');
        }

        const hote = new URL(`http://${adresseExpo}`).hostname;

        if (!/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(hote)) {
            throw new Error('Lance Expo en mode réseau local (LAN).');
        }

        url.hostname = hote;
    }

    return url.toString().replace(/\/+$/, '');
}