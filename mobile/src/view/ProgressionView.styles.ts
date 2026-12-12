import {StyleSheet} from 'react-native';

export const couleurs = {
    texte: '#F4F2ED',
    secondaire: '#D1D1D6',
    gris: '#1C1D22',
    bordure: '#303038',
    or: '#E8B84A',
    vert: '#34D399',
    bleu: '#6EA8FF',
    verrouille: '#B8BDC7',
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
    },

    contenu: {
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 32,
    },

    titre: {
        color: couleurs.texte,
        fontSize: tailles.titre,
        fontWeight: '700',
        marginTop: 24,
    },

    scoreGlobal: {
        color: couleurs.or,
        fontSize: tailles.texte,
        fontWeight: '500',
        marginTop: 6,
        marginBottom: 20,
    },

    listeNiveaux: {
        gap: 12,
    },

    carte: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: couleurs.gris,
        borderColor: couleurs.bordure,
        borderWidth: 1,
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 16,
        gap: 12,
        minHeight: 82,
    },

    cartePressee: {
        opacity: 0.75,
    },

    cercle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },

    numero: {
        fontSize: 17,
        fontWeight: '700',
    },

    informations: {
        flex: 1,
        gap: 6,
    },

    nomNiveau: {
        color: couleurs.texte,
        fontSize: tailles.texte,
        fontWeight: '600',
    },

    scoreNiveau: {
        color: couleurs.secondaire,
        fontSize: tailles.petit,
    },

    barre: {
        height: 5,
        backgroundColor: '#34353D',
        borderRadius: 4,
        overflow: 'hidden',
    },

    remplissage: {
        height: '100%',
        borderRadius: 4,
    },

    statut: {
        fontSize: 11,
        fontWeight: '700',
        textAlign: 'right',
        width: 80,
    },

    message: {
        color: couleurs.secondaire,
        fontSize: tailles.texte,
        marginVertical: 16,
    },

    erreur: {
        color: '#FF7588',
        fontSize: tailles.saisie,
        marginVertical: 16,
    },

    platine: {
        color: couleurs.or,
        fontSize: tailles.saisie,
        fontWeight: '700',
        textAlign: 'center',
        marginTop: 24,
    },
    actionsNiveau: {
        alignItems: 'flex-end',
        justifyContent: 'center',
        gap: 8,
    },

    rejouer: {
        color: couleurs.or,
        fontSize: 12,
        fontWeight: '600',
        borderWidth: 1,
        borderColor: couleurs.or,
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 5,
        backgroundColor: '#1C1D22',
    },
});