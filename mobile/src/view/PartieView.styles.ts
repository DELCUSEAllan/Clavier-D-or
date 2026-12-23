import {StyleSheet} from 'react-native';
import {couleurs} from '@/theme/couleurs';
import {tailles} from '@/theme/tailles';

export const styles = StyleSheet.create({
    ecran: {
        flex: 1,
        backgroundColor: 'transparent',
        paddingHorizontal: 20,
        paddingTop: 16,
    },
    entete: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        marginBottom: 20,
    },
    enteteTexte: {
        flex: 1,
        gap: 4
    },
    titre: {
        color: couleurs.texte,
        fontSize: 20,
        fontWeight: '700'
    },
    infoPartie: {
        color: couleurs.secondaire,
        fontSize: tailles.texte,
        fontWeight: '500',
    },
    retour: {
        color: couleurs.texte,
        backgroundColor: couleurs.carte,
        borderRadius: 12,
        width: 44,
        height: 44,
        lineHeight: 44,
        textAlign: 'center',
        fontSize: 26,
    },

    contenu: {
        gap: 10,
        paddingBottom: 40,
    },

    carteQuestion: {
        gap: 12,
        padding: 18,
        marginBottom: 4,
        backgroundColor: couleurs.carte,
        borderColor: couleurs.bordure,
        borderWidth: 1,
        borderRadius: 16,
    },
    badge: {
        alignSelf: 'flex-start',
        backgroundColor: couleurs.or,
        color: couleurs.fond,
        borderRadius: 8,
        paddingHorizontal: 9,
        paddingVertical: 4,
        fontSize: 12,
        fontWeight: '700',
    },
    enonce: {
        color: couleurs.texte,
        fontSize: 20,
        lineHeight: 27,
        fontWeight: '700'
    },
    proposition: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 54,
        padding: 12,
        backgroundColor: couleurs.carte,
        borderColor: couleurs.bordure,
        borderWidth: 1,
        borderRadius: 12,
    },
    lettre: {
        width: 28,
        height: 28,
        lineHeight: 28,
        textAlign: 'center',
        borderRadius: 14,
        backgroundColor: couleurs.bordure,
        color: couleurs.texte,
        fontWeight: '700',
    },
    texteProposition: {
        flex: 1,
        color: couleurs.texte,
        fontSize: tailles.texte
    },
    propositionSelectionnee: {
        borderColor: couleurs.or,
    },
    encadreCorrection: {
        borderColor: couleurs.or,
    },
    propositionCorrecte: {
        borderColor: couleurs.reponseCorrecte,
        backgroundColor: '#122D24',
    },
    propositionIncorrecte: {
        borderColor: couleurs.reponseIncorrecte,
        backgroundColor: '#361922',
    },
    viePerdue: {
        color: couleurs.reponseIncorrecte,
        fontWeight: '700',
    },
    resumeCorrection: {
        flexDirection: 'column',
        alignItems: 'stretch',
        gap: 6,
    },
    titreCorrection: {
        color: couleurs.reponseIncorrecte,
        fontSize: tailles.petit,
        fontWeight: '700',
    },
    titreCorrectionReussie: {
        color: couleurs.reponseCorrecte,
    },
    barreProgression: {
        height: 7,
        borderRadius: 3,
        backgroundColor: couleurs.carte,
        overflow: 'hidden',
        marginBottom: 16,
    },
    barreProgressionRemplie: {
        height: '100%',
        backgroundColor: '#1F6FFF',
        borderRadius: 3,
    },
    statistiques: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    bilanContenu: {
        width: '100%',
        maxWidth: 420,
        alignSelf: 'center',
        paddingTop: 16,
        paddingBottom: 32,
        gap: 22,
    },
    bilanEntete: {
        alignItems: 'center',
        gap: 8,
        marginBottom: 6,
    },
    bilanMedaillon: {
        width: 88,
        height: 88,
        borderRadius: 44,
        backgroundColor: '#292517',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    bilanTitre: {
        color: couleurs.texte,
        fontSize: 25,
        fontWeight: '700',
        textAlign: 'center',
    },
    bilanStat: {
        flex: 1,
        minWidth: 0,
        minHeight: 66,
        backgroundColor: couleurs.carte,
        borderColor: '#2D2E34',
        borderWidth: 1,
        borderRadius: 14,
        paddingVertical: 10,
        paddingHorizontal: 4,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
    },
    bilanValeur: {
        fontSize: 19,
        fontWeight: '700',
        textAlign: 'center',
    },
    bilanLibelle: {
        color: couleurs.secondaire,
        fontSize: 12,
        fontWeight: '500',
        textAlign: 'center',
    },
    bilanTheme: {
        backgroundColor: couleurs.carte,
        borderColor: '#2D2E34',
        borderWidth: 1,
        borderRadius: 14,
        padding: 14,
        gap: 6,
    },
    bilanNomTheme: {
        color: couleurs.texte,
        fontSize: tailles.saisie,
        fontWeight: '600',
    },
    bilanEtoile: {
        color: couleurs.or,
        fontSize: 48,
        lineHeight: 52,
        includeFontPadding: false,
        marginBottom: 8,
    },
    boutonJoker: {
        minHeight: 52,
        borderWidth: 1,
        borderColor: couleurs.or,
        borderRadius: 12,
        backgroundColor: couleurs.carte,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginTop: 16,
    },
    texteJoker: {
        color: couleurs.or,
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    jokerDesactive: {
        opacity: 0.4,
    },
    encadreJoker: {
        borderWidth: 1,
        borderColor: couleurs.or,
        borderRadius: 12,
        backgroundColor: '#E8B84A14',
        padding: 16,
        marginTop: 16,
    },
});