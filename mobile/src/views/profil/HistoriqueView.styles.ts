import {StyleSheet} from 'react-native';
import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';
import {tailles} from '@/theme/tailles';

export const styles = StyleSheet.create({
    ecran: {
        flex: 1
    },

    contenu: {
        width: '100%',
        maxWidth: 640,
        alignSelf: 'center',
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 40,
    },

    boutonRetour: {
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 44,
        gap: 8,
        marginBottom: 16,
    },

    boutonPresse: {
        opacity: 0.75
    },

    flecheRetour: {
        color: couleurs.or,
        fontFamily: polices.sousTitre,
        fontSize: 26,
    },

    texteRetour: {
        color: couleurs.secondaire,
        fontFamily: polices.sousTitre,
        fontSize: tailles.texte,
    },

    titre: {
        color: couleurs.texte,
        fontFamily: polices.titre,
        fontSize: tailles.titrePrincipal,
        marginBottom: 10,
    },

    sousTitre: {
        color: couleurs.secondaire,
        fontFamily: polices.texte,
        fontSize: tailles.texte,
        lineHeight: 22,
        marginBottom: 24,
    },

    chargement: {
        paddingVertical: 40
    },

    erreur: {
        color: couleurs.rouge,
        fontFamily: polices.texteAccentue,
        marginBottom: 16,
    },

    carteVide: {
        paddingVertical: 28,
        gap: 12
    },

    titreVide: {
        color: couleurs.or,
        fontFamily: polices.sousTitre,
        textAlign: 'center',
        fontSize: 18,
    },

    descriptionVide: {
        color: couleurs.secondaire,
        fontFamily: polices.texte,
        textAlign: 'center',
        lineHeight: 22,
    },

    liste: {
        gap: 16
    },

    pagination: {
        marginTop: 24,
        gap: 12
    },

    numeroPage: {
        color: couleurs.secondaire,
        fontFamily: polices.information,
        fontSize: tailles.texte,
        textAlign: 'center',
    },

    boutonsPagination: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },

    boutonPagination: {
        flexGrow: 1,
        flexBasis: 154
    },
});
