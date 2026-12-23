import {StyleSheet} from 'react-native';
import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';

export const styles = StyleSheet.create({
    ecran: {
        flex: 1
    },

    contenu: {
        flexGrow: 1,
        justifyContent: 'center',
        width: '100%',
        maxWidth: 640,
        alignSelf: 'center',
        padding: 24,
        gap: 14,
    },

    entete: {
        alignItems: 'center',
        gap: 6,
        marginBottom: 8
    },

    image: {
        flexShrink: 0,
    },

    titre: {
        fontFamily: polices.titre,
        fontSize: 25,
        textAlign: 'center',
        color: couleurs.texte,
    },
    panneau: {
        padding: 20,
        gap: 12
    },

    libelle: {
        fontFamily: polices.sousTitre,
        fontSize: 14,
        letterSpacing: 1.6,
        color: couleurs.secondaire,
        textAlign: 'center',
    },

    score: {
        fontFamily: polices.score,
        fontSize: 32,
        textAlign: 'center'
    },

    ligne: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        borderTopWidth: 1,
        borderColor: couleurs.bordurePanneau,
        paddingTop: 10,
    },
    texte: {
        fontFamily: polices.texte,
        fontSize: 16,
        color: couleurs.secondaire
    },

    valeur: {
        fontFamily: polices.sousTitre,
        fontSize: 17,
        color: couleurs.texte
    },

    suite: {
        fontFamily: polices.texte,
        color: couleurs.secondaire,
        textAlign: 'center'
    },

    platine: {
        fontFamily: polices.sousTitre,
        color: couleurs.or,
        textAlign: 'center'
    },

    erreur: {
        fontFamily: polices.texte,
        color: couleurs.rouge,
        textAlign: 'center'
    },
});
