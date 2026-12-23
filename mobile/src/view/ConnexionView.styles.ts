import {StyleSheet} from 'react-native';
import {couleurs} from '@/theme/couleurs';
import {tailles} from '@/theme/tailles';

import {polices} from '@/theme/polices';

export const styles = StyleSheet.create({
    ecran: {
        flex: 1,
        backgroundColor: 'transparent',
    },

    contenu: {
        width: '100%',
        maxWidth: 640,
        alignSelf: 'center',
        paddingBottom: 40,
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
        fontFamily: polices.information,
        letterSpacing: 2,
    },

    titre: {
        color: couleurs.texte,
        fontSize: tailles.titrePrincipal,
        fontFamily: polices.titre,
        marginTop: 40,
    },

    sousTitre: {
        fontFamily: polices.texte,
        color: couleurs.secondaire,
        fontSize: tailles.texte,
        marginTop: 8,
    },

    libelle: {
        fontSize: tailles.texte,
        color: couleurs.texte,
        fontFamily: polices.sousTitre,
        marginTop: 24,
        marginBottom: 8,
    },

    champ: {
        fontFamily: polices.texte,
        minHeight: 54,
        backgroundColor: couleurs.carte,
        borderRadius: 8,
        paddingHorizontal: 16,
        color: couleurs.texte,
        fontSize: tailles.saisie,
    },

    actions: {
        gap: 12,
        marginTop: 24,
    },

    halo: {
        ...StyleSheet.absoluteFill,
    },

    lienOublie: {
        alignSelf: 'flex-end',
        color: couleurs.or,
        fontSize: tailles.texte,
        fontFamily: polices.sousTitre,
        marginTop: 8,
        paddingVertical: 8,
    },

    piedInscription: {
        alignItems: 'center',
        marginTop: 16,
    },

    textePiedInscription: {
        fontFamily: polices.texte,
        color: couleurs.secondaire,
        fontSize: tailles.texte,
    },

    lienInscription: {
        color: couleurs.or,
        fontSize: tailles.texte,
        fontFamily: polices.sousTitre,
        paddingVertical: 8,
    },

    cadreChamp: {
        alignSelf: 'stretch',
        borderWidth: 2,
        borderColor: 'transparent',
        borderRadius: 8,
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
        color: couleurs.rouge,
        fontSize: 14,
        fontFamily: polices.information,
        marginTop: 12,
        lineHeight: 20,
    },
});
