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

    titreSection: {
        color: couleurs.texte,
        fontFamily: polices.titre,
        fontSize: tailles.titreSection,
        marginTop: 28,
        marginBottom: 16,
    },

    identite: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        paddingVertical: 22,
    },

    avatar: {
        width: 56,
        height: 56,
        backgroundColor: couleurs.fondBoutonNiveau,
        borderWidth: 1,
        borderColor: couleurs.bordureBoutonNiveau,
        alignItems: 'center',
        justifyContent: 'center',
        borderTopLeftRadius: 14,
        borderBottomRightRadius: 14,
    },

    initiale: {
        color: couleurs.or,
        fontFamily: polices.score,
        fontSize: 24,
    },

    informationsUtilisateur: {
        flex: 1,
        minWidth: 0,
        gap: 5,
    },

    libellePilote: {
        color: couleurs.bleu,
        fontFamily: polices.sousTitre,
        fontSize: 12,
        letterSpacing: 1.8,
    },

    pseudo: {
        color: couleurs.texte,
        fontFamily: polices.titre,
        fontSize: 18,
    },

    email: {
        color: couleurs.secondaire,
        fontFamily: polices.texte,
        fontSize: tailles.petit,
        lineHeight: 20,
        flexShrink: 1,
    },

    carteScore: {
        paddingVertical: 24,
        paddingHorizontal: 18,
        marginBottom: 14,
        alignItems: 'center',
    },

    libelleScore: {
        color: couleurs.or,
        fontFamily: polices.sousTitre,
        fontSize: tailles.petit,
        letterSpacing: 2.5,
        textAlign: 'center',
    },

    valeurScore: {
        color: couleurs.texte,
        fontFamily: polices.score,
        fontSize: tailles.scorePrincipal,
        textAlign: 'center',
        marginTop: 12,
    },

    scoreMaximal: {
        color: couleurs.secondaire,
        fontFamily: polices.information,
        fontSize: 17,
        marginTop: 4,
        textAlign: 'center',
    },

    trajectoire: {
        width: '100%',
        marginTop: 8,
    },

    pourcentageScore: {
        color: couleurs.or,
        fontFamily: polices.texteAccentue,
        fontSize: tailles.petit,
        textAlign: 'center',
        marginTop: 2,
    },

    grilleStatistiques: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },

    chargement: {
        paddingVertical: 32,
        alignItems: 'center',
    },

    erreur: {
        color: couleurs.rouge,
        fontFamily: polices.texte,
        fontSize: tailles.texte,
        lineHeight: 22,
        marginTop: 12,
        textAlign: 'center',
    },

    actionsProfil: {
        width: '100%',
        marginTop: 26,
        gap: 14,
    },
});