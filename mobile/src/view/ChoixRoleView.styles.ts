import { StyleSheet } from 'react-native';

export const couleurs = {
    texte: '#F4F2ED',
    secondaire: '#C4C7D0',
    gris: '#1C1D22',
    bordure: '#303038',
    bleu: '#6DA3FF',
    vert: '#42D6A0',
    or: '#E8B84A',
    rouge: '#FF7185',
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
        backgroundColor: 'transparent',
    },
    contenu: {
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 32,
    },
    retour: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: couleurs.gris,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    fleche: {
        color: couleurs.texte,
        fontSize: tailles.titre,
        lineHeight: 32,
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
    listeRoles: {
        gap: 12,
        marginBottom: 24,
    },
    carteRole: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: couleurs.gris,
        borderWidth: 1.5,
        borderColor: couleurs.bordure,
        borderRadius: 16,
        padding: 16,
        minHeight: 108,
        gap: 14,
    },
    carteSelectionnee: {
        borderColor: '#397BFF',
        backgroundColor: '#151E30',
    },
    iconeRole: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    texteIcone: {
        fontSize: tailles.saisie,
        fontWeight: '700',
    },
    informations: {
        flex: 1,
        gap: 5,
    },
    nomRole: {
        color: couleurs.texte,
        fontSize: 17,
        fontWeight: '700',
    },
    description: {
        color: couleurs.secondaire,
        fontSize: tailles.petit,
        lineHeight: 18,
    },
    joker: {
        fontSize: tailles.petit,
        fontWeight: '600',
        marginTop: 4,
    },
    validation: {
        color: couleurs.bleu,
        fontSize: 19,
        fontWeight: '700',
        alignSelf: 'flex-start',
    },
    avertissement: {
        color: couleurs.secondaire,
        fontSize: tailles.petit,
        lineHeight: 19,
        textAlign: 'center',
        marginTop: 16,
    },
    erreur: {
        color: couleurs.rouge,
        fontSize: tailles.saisie,
        textAlign: 'center',
        marginTop: 16,
    },
});