import {StyleSheet} from 'react-native';

import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';
import {tailles} from '@/theme/tailles';

export const styles = StyleSheet.create({
    carte: {
        paddingHorizontal: 18,
        paddingVertical: 20,
        gap: 10,
    },

    enteteNiveau: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
        paddingRight: 12,
    },

    numeroNiveau: {
        fontFamily: polices.sousTitre,
        fontSize: tailles.petit,
        letterSpacing: 1.5,
    },

    statut: {
        fontFamily: polices.sousTitre,
        fontSize: tailles.information,
        letterSpacing: 1,
    },

    nomNiveau: {
        color: couleurs.texte,
        fontFamily: polices.titre,
        fontSize: 18,
        lineHeight: 26,
    },

    scoreNiveau: {
        color: couleurs.secondaire,
        fontFamily: polices.information,
        fontSize: tailles.saisie,
    },

    niveauVerrouille: {
        color: couleurs.verrouille,
        fontFamily: polices.texte,
        fontSize: tailles.texte,
        lineHeight: 22,
    },
});
