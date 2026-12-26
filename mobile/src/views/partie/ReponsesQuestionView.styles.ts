import {StyleSheet} from 'react-native';

import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';
import {tailles} from '@/theme/tailles';

export const styles = StyleSheet.create({
    conteneur: {
        gap: 12,
    },

    listeReponses: {
        gap: 10,
        marginBottom: 8,
    },

    proposition: {
        paddingHorizontal: 16,
        paddingVertical: 14,
    },

    ligneReponse: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
    },

    touche: {
        width: 34,
        height: 34,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: couleurs.fondSpatial,
        borderWidth: 1,
        borderBottomWidth: 3,
        borderRadius: 5,
    },

    lettre: {
        color: couleurs.texte,
        fontFamily: polices.titre,
        fontSize: 15,
    },

    texteProposition: {
        flex: 1,
        color: couleurs.texte,
        fontFamily: polices.texteAccentue,
        fontSize: 16,
        lineHeight: 23,
    },

    symboleCorrect: {
        color: couleurs.vert,
        fontSize: 21,
        fontWeight: '700',
    },

    symboleIncorrect: {
        color: couleurs.rouge,
        fontSize: 21,
        fontWeight: '700',
    },

    appuye: {
        opacity: 0.75,
    },

    correction: {
        padding: 18,
        gap: 10,
    },

    titreCorrection: {
        fontFamily: polices.sousTitre,
        fontSize: tailles.texte,
        letterSpacing: 1.5,
    },

    texteCorrection: {
        color: couleurs.texte,
        fontFamily: polices.texte,
        fontSize: tailles.texte,
        lineHeight: 22,
    },

    resultatCorrection: {
        fontFamily: polices.score,
        fontSize: 17,
    },

    erreur: {
        color: couleurs.rouge,
        fontFamily: polices.texteAccentue,
        fontSize: tailles.texte,
        textAlign: 'center',
    },
});