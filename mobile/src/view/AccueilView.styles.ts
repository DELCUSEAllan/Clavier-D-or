import { StyleSheet } from 'react-native';

const couleurs = {
    fond: '#0B0B0D',
    or: '#E8B84A',
    texte: '#F4F2ED',
};

export const styles = StyleSheet.create({
    ecran: {
        flex: 1,
        backgroundColor: couleurs.fond,
        paddingHorizontal: 24,
        paddingTop: 32,
    },
    marque: {
        color: couleurs.or,
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 2,
    },
    titre: {
        color: couleurs.texte,
        fontSize: 28,
        fontWeight: '700',
        marginTop: 24,
    },
});