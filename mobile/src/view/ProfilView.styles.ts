import { StyleSheet } from 'react-native';

export const couleurs = {
    fond: '#0B0B0D',
    texte: '#F4F2ED',
    secondaire: '#A8ADB7',
    or: '#E8B84A',
    noir: '#FFFFFF',
    rouge: '#F87171'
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
        backgroundColor: couleurs.fond,
        padding: 24,
    },
    titre: {
        color: couleurs.noir,
        fontSize: tailles.titre,
        fontWeight: '700',
        marginBottom: 20,
    },
    carte: {
        backgroundColor: '#1C1C21',
        borderRadius: 16,
        padding: 16,
    },
    libelle: {
        color: '#A1A1AA',
        fontSize: tailles.petit,
    },
    pseudo: {
        color: couleurs.noir,
        fontSize: 20,
        fontWeight: '600',
        marginTop: 6,
    },
    lien: {
        color: couleurs.or,
        fontWeight: '600',
        marginTop: 12,
    },
    boutonDeconnexion: {
        marginTop: 16,
        minHeight: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: couleurs.rouge,
        borderRadius: 12,
    },
    texteDeconnexion: {
        color: couleurs.rouge,
        fontWeight: '600',
    },
});