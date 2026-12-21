import {StyleSheet} from 'react-native';

import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';
import {tailles} from '@/theme/tailles';

export const styles = StyleSheet.create({
    ecran: {
        flex: 1,
    },

    contenu: {
        width: '100%',
        maxWidth: 640,
        alignSelf: 'center',
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 40,
    },

    retour: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        minHeight: 44,
        gap: 8,
        marginBottom: 16,
    },

    fleche: {
        color: couleurs.or,
        fontSize: 32,
    },

    texteRetour: {
        color: couleurs.secondaire,
        fontFamily: polices.sousTitre,
        fontSize: tailles.texte,
    },

    surtitre: {
        color: couleurs.or,
        fontFamily: polices.information,
        fontSize: tailles.petit,
        letterSpacing: 1.5,
        marginBottom: 8,
    },

    titre: {
        color: couleurs.texte,
        fontFamily: polices.titre,
        fontSize: tailles.titrePrincipal,
        marginBottom: 12,
    },

    sousTitre: {
        color: couleurs.secondaire,
        fontFamily: polices.texte,
        fontSize: tailles.texte,
        lineHeight: 22,
        marginBottom: 24,
    },

    listeRoles: {
        gap: 16,
        marginBottom: 24,
    },

    carteRole: {
        paddingHorizontal: 16,
        paddingVertical: 18,
    },

    ligneRole: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
    },

    imageRole: {
        width: '24%',
        maxWidth: 84,
        aspectRatio: 1,
    },

    informations: {
        flex: 1,
        gap: 8,
    },

    enteteRole: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
    },

    nomRole: {
        flexShrink: 1,
        color: couleurs.texte,
        fontFamily: polices.titre,
        fontSize: 17,
    },

    description: {
        color: couleurs.secondaire,
        fontFamily: polices.texte,
        fontSize: tailles.petit,
        lineHeight: 20,
    },

    indicateur: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: couleurs.inactif,
        alignItems: 'center',
        justifyContent: 'center',
    },

    point: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },

    zoneJoker: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginTop: 14,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: couleurs.bordurePanneau,
    },

    libelleJoker: {
        fontFamily: polices.sousTitre,
        fontSize: 13,
        letterSpacing: 1.2,
    },

    texteJoker: {
        flex: 1,
        color: couleurs.texte,
        fontFamily: polices.texteAccentue,
        fontSize: tailles.petit,
        lineHeight: 20,
    },

    avertissement: {
        color: couleurs.secondaire,
        fontFamily: polices.texte,
        fontSize: tailles.petit,
        lineHeight: 20,
        textAlign: 'center',
        marginTop: 16,
    },

    erreur: {
        color: couleurs.rouge,
        fontFamily: polices.texteAccentue,
        fontSize: tailles.texte,
        textAlign: 'center',
        marginTop: 16,
    },

    appuye: {
        opacity: 0.75,
    },
});