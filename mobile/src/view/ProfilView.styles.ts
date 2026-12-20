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
        marginBottom: 20,
    },

    carte: {
        backgroundColor: couleurs.carte,
        borderColor: couleurs.bordure,
        borderWidth: 1,
        borderRadius: 16,
        padding: 18,
    },

    libelle: {
        color: couleurs.secondaire,
        fontSize: tailles.texte,
        fontWeight: '500',
    },

    pseudo: {
        color: couleurs.texte,
        fontSize: 20,
        fontWeight: '700',
        marginTop: 6,
    },

    boutonDeconnexion: {
        marginTop: 24,
        minHeight: 48,
        paddingVertical: 12,
        paddingHorizontal: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: couleurs.fondDeconnexion,
        borderWidth: 1,
        borderColor: couleurs.rouge,
        borderRadius: 12,
    },

    texteDeconnexion: {
        color: couleurs.rouge,
        fontSize: tailles.saisie,
        fontWeight: '700',
    },

    boutonPresse: {
        opacity: 0.65,
    },

    erreur: {
        color: couleurs.rouge,
        fontSize: tailles.petit,
        lineHeight: 20,
        marginTop: 16,
    },
});