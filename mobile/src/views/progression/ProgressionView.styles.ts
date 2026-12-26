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
        marginBottom: 20,
    },

    panneauScoreGlobal: {
        alignItems: 'center',
        paddingVertical: 22,
        gap: 8,
        marginBottom: 24,
    },

    libelleScoreGlobal: {
        color: couleurs.or,
        fontFamily: polices.sousTitre,
        fontSize: tailles.petit,
        letterSpacing: 2,
    },

    scoreGlobal: {
        color: couleurs.texte,
        fontFamily: polices.score,
        fontSize: tailles.scorePrincipal,
        textAlign: 'center',
    },

    scoreMaximal: {
        color: couleurs.secondaire,
        fontFamily: polices.information,
        fontSize: tailles.saisie,
        textAlign: 'center',
    },

    listeNiveaux: {
        gap: 16,
    },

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

    recompense: {
        width: '100%',
        paddingHorizontal: 16,
        gap: 12,
    },

    platine: {
        color: couleurs.or,
        fontFamily: polices.sousTitre,
        fontSize: tailles.saisie,
        textAlign: 'center',
        marginTop: 10,
    },

    chargement: {
        marginTop: 32,
    },

    erreur: {
        color: couleurs.rouge,
        fontFamily: polices.texte,
        fontSize: tailles.texte,
        textAlign: 'center',
        marginBottom: 16,
    },
});
