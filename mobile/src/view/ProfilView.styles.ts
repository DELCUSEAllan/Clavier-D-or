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
        paddingTop: 24,
        paddingBottom: 40,
    },

    titre: {
        color: couleurs.texte,
        fontSize: tailles.titre,
        fontWeight: '700',
        marginTop: 24,
        marginBottom: 20,
    },

    titreSection: {
        color: couleurs.texte,
        fontSize: 20,
        fontWeight: '700',
        marginTop: 28,
        marginBottom: 16,
    },

    carte: {
        backgroundColor: couleurs.carte,
        borderColor: couleurs.bordure,
        borderWidth: 1,
        borderRadius: 16,
        padding: 20,
    },

    identite: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },

    avatar: {
        width: 58,
        height: 58,
        borderRadius: 29,
        backgroundColor: couleurs.fondBoutonNiveau,
        borderWidth: 1,
        borderColor: couleurs.bordureBoutonNiveau,
        alignItems: 'center',
        justifyContent: 'center',
    },

    initiale: {
        color: couleurs.or,
        fontSize: 26,
        fontWeight: '800',
    },

    informationsUtilisateur: {
        flex: 1,
        minWidth: 0,
        gap: 5,
    },

    pseudo: {
        color: couleurs.texte,
        fontSize: 21,
        fontWeight: '700',
    },

    email: {
        color: couleurs.secondaire,
        fontSize: tailles.petit,
        lineHeight: 20,
        flexShrink: 1,
    },

    carteScore: {
        backgroundColor: couleurs.fondBoutonNiveau,
        borderColor: couleurs.bordureBoutonNiveau,
        borderWidth: 1,
        borderRadius: 16,
        padding: 20,
        marginBottom: 12,
        alignItems: 'center',
    },

    libelleScore: {
        color: couleurs.or,
        fontSize: tailles.petit,
        fontWeight: '700',
        letterSpacing: 1.5,
    },

    valeurScore: {
        color: couleurs.texte,
        fontSize: 30,
        fontWeight: '800',
        textAlign: 'center',
        marginTop: 10,
    },

    scoreMaximal: {
        color: couleurs.secondaire,
        fontSize: 18,
        fontWeight: '500',
    },

    barreProgression: {
        width: '100%',
        height: 10,
        borderRadius: 5,
        backgroundColor: couleurs.bordure,
        overflow: 'hidden',
        marginTop: 18,
    },

    progressionScore: {
        height: '100%',
        borderRadius: 5,
        backgroundColor: couleurs.or,
    },

    pourcentageScore: {
        color: couleurs.or,
        fontSize: tailles.petit,
        fontWeight: '600',
        marginTop: 10,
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

    boutonDeconnexion: {
        marginTop: 28,
        minHeight: 52,
        paddingHorizontal: 16,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: couleurs.fondDeconnexion,
        borderWidth: 1,
        borderColor: couleurs.rouge,
        borderRadius: 14,
    },

    texteDeconnexion: {
        color: couleurs.rouge,
        fontSize: tailles.saisie,
        fontWeight: '700',
        textAlign: 'center',
    },

    boutonPresse: {
        opacity: 0.65,
    },

    erreur: {
        color: couleurs.rouge,
        fontSize: tailles.texte,
        lineHeight: 22,
        marginTop: 12,
        textAlign: 'center',
    },

    boutonHistorique: {
        marginTop: 24,
        minHeight: 52,
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: couleurs.fondBoutonNiveau,
        borderColor: couleurs.bordureBoutonNiveau,
        borderWidth: 1,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },

    texteHistorique: {
        color: couleurs.or,
        fontSize: tailles.saisie,
        fontWeight: '700',
        textAlign: 'center',
    },

    boutonRapport: {
        minHeight: 54,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginTop: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#28251D',
        borderWidth: 1,
        borderColor: couleurs.or,
        borderRadius: 12,
    },

    texteRapport: {
        color: couleurs.or,
        fontSize: 15,
        fontWeight: '700',
        textAlign: 'center',
    },
    actionsProfil: {
        width: '100%',
        marginTop: 24,
        gap: 14,
    },
});