import {StyleSheet} from 'react-native';
import {couleurs} from '@/theme/couleurs';
import {tailles} from '@/theme/tailles';

export const styles = StyleSheet.create({
    ecran: {
        flex: 1,
        backgroundColor: 'transparent',
    },

    contenu: {
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 32,
    },

    titre: {
        color: couleurs.texte,
        fontSize: tailles.titre,
        fontWeight: '700',
        marginTop: 24,
    },

    scoreGlobal: {
        color: couleurs.or,
        fontSize: tailles.texte,
        fontWeight: '500',
        marginTop: 6,
        marginBottom: 20,
    },

    listeNiveaux: {
        gap: 12,
    },

    carte: {
        backgroundColor: couleurs.carte,
        borderColor: couleurs.bordure,
        borderWidth: 1,
        borderRadius: 16,
        padding: 16,
        gap: 16,
    },

    cartePressee: {
        opacity: 0.75,
    },

    contenuCarte: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
    },

    cercle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },

    numero: {
        fontSize: 18,
        fontWeight: '700',
    },

    informations: {
        flex: 1,
        gap: 8,
    },

    nomNiveau: {
        color: couleurs.texte,
        fontSize: 17,
        fontWeight: '700',
    },

    ligneScore: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 6,
    },

    scoreNiveau: {
        color: couleurs.secondaire,
        fontSize: tailles.texte,
        fontWeight: '500',
    },

    barre: {
        height: 6,
        backgroundColor: '#34353D',
        borderRadius: 4,
        overflow: 'hidden',
    },

    remplissage: {
        height: '100%',
        borderRadius: 4,
    },

    statut: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.4,
    },

    boutonNiveau: {
        width: '100%',
        minHeight: 48,
        backgroundColor: couleurs.fondBoutonNiveau,
        borderColor: couleurs.bordureBoutonNiveau,
        borderWidth: 1,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
    },

    texteBoutonNiveau: {
        color: couleurs.or,
        fontSize: tailles.saisie,
        fontWeight: '700',
        textAlign: 'center',
    },

    message: {
        color: couleurs.secondaire,
        fontSize: tailles.texte,
        marginVertical: 16,
    },

    erreur: {
        color: '#FF7588',
        fontSize: tailles.saisie,
        marginVertical: 16,
    },

    platine: {
        color: couleurs.or,
        fontSize: tailles.saisie,
        fontWeight: '700',
        textAlign: 'center',
        marginTop: 24,
    },
});