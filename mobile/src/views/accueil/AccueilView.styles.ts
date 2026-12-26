import {StyleSheet} from 'react-native';

import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';
import {tailles} from '@/theme/tailles';

export const styles = StyleSheet.create({
    ecran: {
        flex: 1,
        backgroundColor: 'transparent',
    },

    contenu: {
        width: '100%',
        maxWidth: 640,
        alignSelf: 'center',
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 40,
    },

    titre: {
        color: couleurs.texte,
        fontFamily: polices.titre,
        fontSize: tailles.titrePrincipal,
        marginTop: 24,
        marginBottom: 24,
    },

    cartePartie: {
        gap: 14,
        paddingVertical: 24,
    },

    marque: {
        color: couleurs.or,
        fontFamily: polices.sousTitre,
        fontSize: tailles.information,
        letterSpacing: 2,
    },

    titrePartie: {
        color: couleurs.texte,
        fontFamily: polices.titre,
        fontSize: tailles.titreSection,
    },

    theme: {
        color: couleurs.secondaire,
        fontFamily: polices.sousTitre,
        fontSize: 18,
    },

    informationsNiveau: {
        gap: 6,
    },

    infoPartie: {
        color: couleurs.secondaire,
        fontFamily: polices.texte,
        fontSize: tailles.saisie,
    },

    niveauReussi: {
        color: couleurs.vert,
        fontFamily: polices.texteAccentue,
        fontSize: tailles.saisie,
    },

    erreur: {
        color: couleurs.rouge,
        fontFamily: polices.texte,
        fontSize: tailles.texte,
        lineHeight: 22,
    },

    messageErreur: {
        marginTop: 16,
        textAlign: 'center',
    },

    chargement: {
        paddingVertical: 24,
        alignItems: 'center',
    },
});