import { StyleSheet } from 'react-native';
import { couleurs } from '@/theme/couleurs';
import { tailles } from '@/theme/tailles';

export const styles = StyleSheet.create({
    ecran: {
        flex: 1,
        backgroundColor: 'transparent',
        paddingHorizontal: 24,
        paddingTop: 24,
    },
    marque: {
        color: couleurs.or,
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 2,
    },
    titre: {
        color: couleurs.texte,
        fontSize: 28,
        fontWeight: '700',
        marginTop: 24,
    },
    cartePartie: {
        marginTop: 24,
        padding: 18,
        gap: 10,
        backgroundColor: couleurs.carte,
        borderColor: '#303038',
        borderWidth: 1,
        borderRadius: 18,
    },
    titrePartie: {
        color: couleurs.texte,
        fontSize: 18,
        fontWeight: '700',
    },
    infoPartie: {
        color: couleurs.secondaire,
        fontSize: tailles.petit,
    },
});