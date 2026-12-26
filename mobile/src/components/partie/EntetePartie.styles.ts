import {StyleSheet} from 'react-native';

import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';
import {tailles} from '@/theme/tailles';

export const styles = StyleSheet.create({
    conteneur: {
        width: '100%',
        marginBottom: 20,
    },

    entete: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    retour: {
        color: couleurs.or,
        fontSize: 36,
        width: 44,
        height: 44,
        lineHeight: 44,
        textAlign: 'center',
    },

    informations: {
        flex: 1,
        gap: 4,
    },

    niveau: {
        color: couleurs.or,
        fontFamily: polices.sousTitre,
        fontSize: tailles.petit,
        letterSpacing: 2,
    },

    titre: {
        color: couleurs.texte,
        fontFamily: polices.titre,
        fontSize: 21,
    },

    progression: {
        marginTop: 16,
    },

    numeroQuestion: {
        color: couleurs.secondaire,
        fontFamily: polices.information,
        fontSize: tailles.petit,
        letterSpacing: 1.2,
        textAlign: 'center',
    },

    statistiques: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',

        backgroundColor: couleurs.fondPanneau,

        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: couleurs.bordurePanneau,

        paddingVertical: 12,
        paddingHorizontal: 4,
        marginTop: 4,
    },

    statistique: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 8,
    },

    statistiqueScore: {
        flex: 1.6,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: 8,
    },

    separateur: {
        width: 1,
        height: 28,
        backgroundColor: couleurs.bordurePanneau,
    },

    icone: {
        width: 28,
        height: 28,
    },

    iconeRole: {
        width: 34,
        height: 34,
    },

    iconeDesactivee: {
        opacity: 0.4,
    },

    vies: {
        color: couleurs.rouge,
        fontFamily: polices.score,
        fontSize: 18,
    },

    score: {
        color: couleurs.or,
        fontFamily: polices.score,
        fontSize: 17,
        flexShrink: 1,
        textAlign: 'center',
    },

    jokers: {
        color: couleurs.texte,
        fontFamily: polices.score,
        fontSize: 18,
    },

    jokerEpuise: {
        color: couleurs.inactif,
    },
});