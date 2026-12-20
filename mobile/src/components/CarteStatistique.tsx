import {StyleSheet, Text, View} from 'react-native';

import {couleurs} from '@/theme/couleurs';
import {tailles} from '@/theme/tailles';

type ProprieteCarteStatistique = {
    libelle: string;
    valeur: number | string;
    couleur?: string;
};

export default function CarteStatistique({
                                             libelle,
                                             valeur,
                                             couleur = couleurs.texte,
                                         }: ProprieteCarteStatistique) {
    return (
        <View
            accessible
            accessibilityLabel={`${libelle} : ${valeur}`}
            style={styles.carte}
        >
            <Text style={[styles.valeur, {color: couleur}]}>
                {valeur}
            </Text>

            <Text style={styles.libelle}>
                {libelle}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    carte: {
        flexGrow: 1,
        flexBasis: '46%',
        minWidth: 120,
        minHeight: 100,
        backgroundColor: couleurs.carte,
        borderColor: couleurs.bordure,
        borderWidth: 1,
        borderRadius: 16,
        padding: 14,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },

    valeur: {
        fontSize: 26,
        fontWeight: '800',
        textAlign: 'center',
    },

    libelle: {
        color: couleurs.secondaire,
        fontSize: tailles.petit,
        fontWeight: '500',
        textAlign: 'center',
    },
});