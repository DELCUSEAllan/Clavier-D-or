import {StyleSheet} from 'react-native';

import {couleurs} from '@/theme/couleurs';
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
        paddingTop: 16,
        paddingBottom: 40,
    },

    boutonRetour: {
        minWidth: 48,
        minHeight: 48,
        alignSelf: 'flex-start',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: couleurs.carte,
        borderRadius: 12,
        borderColor: couleurs.bordure,
        borderWidth: 1,
        marginBottom: 20,
    },

    flecheRetour: {
        color: couleurs.texte,
        fontSize: 28,
        fontWeight: '600',
    },

    titre: {
        color: couleurs.texte,
        fontSize: tailles.titre,
        fontWeight: '700',
    },

    sousTitre: {
        color: couleurs.secondaire,
        fontSize: tailles.texte,
        lineHeight: 22,
        marginTop: 8,
        marginBottom: 24,
    },

    liste: {
        gap: 14,
    },

    chargement: {
        paddingVertical: 48,
        alignItems: 'center',
    },

    carteVide: {
        backgroundColor: couleurs.carte,
        borderColor: couleurs.bordure,
        borderWidth: 1,
        borderRadius: 16,
        padding: 24,
        alignItems: 'center',
        gap: 12,
    },

    titreVide: {
        color: couleurs.texte,
        fontSize: 18,
        fontWeight: '700',
        textAlign: 'center',
    },

    descriptionVide: {
        color: couleurs.secondaire,
        fontSize: tailles.texte,
        lineHeight: 22,
        textAlign: 'center',
    },

    erreur: {
        color: couleurs.rouge,
        fontSize: tailles.texte,
        lineHeight: 22,
        textAlign: 'center',
        marginBottom: 20,
    },

    pagination: {
        marginTop: 24,
        gap: 12,
    },

    numeroPage: {
        color: couleurs.secondaire,
        fontSize: tailles.texte,
        fontWeight: '600',
        textAlign: 'center',
    },

    boutonsPagination: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },

    boutonPagination: {
        flexGrow: 1,
        flexBasis: 130,
        minHeight: 50,
        paddingHorizontal: 12,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: couleurs.fondBoutonNiveau,
        borderColor: couleurs.bordureBoutonNiveau,
        borderWidth: 1,
        borderRadius: 12,
    },

    textePagination: {
        color: couleurs.or,
        fontSize: tailles.texte,
        fontWeight: '700',
        textAlign: 'center',
    },

    boutonDesactive: {
        opacity: 0.4,
    },

    boutonPresse: {
        opacity: 0.7,
    },
});