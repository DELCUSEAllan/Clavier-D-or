import {StyleSheet} from 'react-native';

export const couleurs = {
    fond: '#0B0B0D',
    texte: '#F4F2ED',
    secondaire: '#A8ADB7',
    or: '#E8B84A',
    gris: '#1C1D22',
    erreur: '#FF7588',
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
        paddingTop: 32,
    },
    logo: {
        width: 144,
        height: 36,
        alignSelf: 'flex-start',
        marginLeft: -16,
    },
    marque: {
        color: couleurs.or,
        fontSize: tailles.petit,
        fontWeight: '700',
        letterSpacing: 2,
    },
    titre: {
        color: couleurs.texte,
        fontSize: tailles.titre,
        fontWeight: '700',
        marginTop: 40,
    },
    sousTitre: {
        color: couleurs.secondaire,
        fontSize: tailles.texte,
        marginTop: 8,
    },
    libelle: {
        color: couleurs.texte,
        fontWeight: '600',
        marginTop: 24,
        marginBottom: 8,
    },
    champ: {
        minHeight: 54,
        backgroundColor: couleurs.gris,
        borderRadius: 14,
        paddingHorizontal: 16,
        color: couleurs.texte,
        fontSize: tailles.saisie,
    },
    actions: {
        marginTop: 24,
    },

    halo: {
        ...StyleSheet.absoluteFill,
    },
    lienOublie: {
        alignSelf: 'flex-end',
        color: couleurs.or,
        fontSize: tailles.texte,
        fontWeight: '600',
        marginTop: 8,
        paddingVertical: 8,
    },
    boutonRetour: {
        alignSelf: 'stretch',
        marginTop: 12,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: couleurs.or,
        color: couleurs.fond,
        fontSize: tailles.texte,
        lineHeight: 20,
        fontWeight: '600',
        textAlign: 'center',
    },
    piedInscription: {
        alignItems: 'center',
        marginTop: 16,
    },
    textePiedInscription: {
        color: couleurs.secondaire,
        fontSize: tailles.texte,
    },
    lienInscription: {
        color: couleurs.or,
        fontSize: tailles.texte,
        fontWeight: '600',
        paddingVertical: 8,
    },
    cadreChamp: {
        alignSelf: 'stretch',
        borderWidth: 2,
        borderColor: 'transparent',
        borderRadius: 14,
        overflow: 'hidden',
    },
    champActif: {
        borderColor: couleurs.or,
    },
    saisieSansCadre: {
        borderWidth: 0,
        borderRadius: 0,
    },
    messageErreur: {
        color: couleurs.erreur,
        fontSize: 14,
        fontWeight: '500',
        marginTop: 12,
        lineHeight: 20,
    },
});