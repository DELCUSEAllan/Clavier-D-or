import { StyleSheet } from 'react-native';

export const couleurs = {
    fond: '#0B0B0D',
    texte: '#F4F2ED',
    secondaire: '#D1D1D6',
    or: '#E8B84A',
    gris: '#1C1D22'
};

const tailles = {
    petit: 14,
    texte: 15,
    saisie: 16,
    titre: 28,
};

export const styles = StyleSheet.create({
    ecran: {
        flex: 1,
        backgroundColor: 'transparent',
        paddingHorizontal: 24,
        paddingTop: 24,
    },
    marque: {
        color: couleurs.or,
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 2,
    },
    titre: {
        color: couleurs.texte,
        fontSize: 28,
        fontWeight: '700',
        marginTop: 24,
    },
    cartePartie: {
        marginTop: 24,
        padding: 18,
        gap: 10,
        backgroundColor: couleurs.gris,
        borderColor: '#303038',
        borderWidth: 1,
        borderRadius: 18,
    },
    titrePartie: {
        color: couleurs.texte,
        fontSize: 18,
        fontWeight: '700',
    },
    infoPartie: {
        color: couleurs.secondaire,
        fontSize: tailles.petit,
    },
});