import { StyleSheet } from 'react-native';

export const couleurs = {
    fond: '#0B0B0D',
    texte: '#F4F2ED',
    secondaire: '#A8ADB7',
    or: '#E8B84A',
    gris: '#1C1D22',
    grisfond: '#303038',
    vertcorrecte: '#3BCB94',
    rougeincorrecte: '#F05270'
};

const tailles = {
    petit: 14,
    texte: 15,
    saisie: 16,
    titre: 28,
};

export const styles = StyleSheet.create({
    ecran: {
        flex: 1,
        backgroundColor: couleurs.fond,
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
        fontSize: 14
    },
    retour: {
        color: couleurs.texte,
        backgroundColor: couleurs.gris,
        borderRadius: 12,
        width: 44,
        height: 44,
        lineHeight: 44,
        textAlign: 'center',
        fontSize: 26,
    },
    contenu: { gap: 10 },
    carteQuestion: {
        gap: 12,
        padding: 18,
        marginBottom: 4,
        backgroundColor: couleurs.gris,
        borderColor: couleurs.grisfond,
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
    enonce: { color: couleurs.texte, fontSize: 20, lineHeight: 27, fontWeight: '700' },
    proposition: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 54,
        padding: 12,
        backgroundColor: couleurs.gris,
        borderColor: couleurs.grisfond,
        borderWidth: 1,
        borderRadius: 12,
    },
    lettre: {
        width: 28,
        height: 28,
        lineHeight: 28,
        textAlign: 'center',
        borderRadius: 14,
        backgroundColor: couleurs.grisfond,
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
        borderColor: couleurs.vertcorrecte,
        backgroundColor: '#122D24',
    },
    propositionIncorrecte: {
        borderColor: couleurs.rougeincorrecte,
        backgroundColor: '#361922',
    },
    viePerdue: {
        color: couleurs.rougeincorrecte,
        fontWeight: '700',
    },
    resumeCorrection: {
        flexDirection: 'column',
        alignItems: 'stretch',
        gap: 6,
    },
    titreCorrection: {
        color: couleurs.rougeincorrecte,
        fontSize: tailles.petit,
        fontWeight: '700',
    },
    titreCorrectionReussie: {
        color: couleurs.vertcorrecte,
    },
    barreProgression: {
        height: 7,
        borderRadius: 3,
        backgroundColor: couleurs.grisfond,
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
});