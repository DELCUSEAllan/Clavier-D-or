import {formaterNombre} from '@/utils/formatage';
import {StyleSheet, Text} from 'react-native';

import PanneauSpatial from '@/components/commun/PanneauSpatial';

import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';
import {tailles} from '@/theme/tailles';

type CarteStatistiqueProps = {
    libelle: string;
    valeur: number | string;
    couleur?: string;
};

export default function CarteStatistique({
                                             libelle,
                                             valeur,
                                             couleur = couleurs.texte,
                                         }: CarteStatistiqueProps) {
    const valeurAffichee = typeof valeur === 'number'
        ? formaterNombre(valeur)
        : valeur;

    return (
        <PanneauSpatial
            style={styles.carte}
            couleurAccent={
                couleur === couleurs.texte
                    ? couleurs.bleu
                    : couleur
            }
            libelleAccessibilite={`${libelle} : ${valeurAffichee}`}
        >
            <Text
                style={[
                    styles.valeur,
                    {color: couleur},
                ]}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                numberOfLines={1}
            >
                {valeurAffichee}
            </Text>

            <Text style={styles.libelle}>
                {libelle}
            </Text>
        </PanneauSpatial>
    );
}

const styles = StyleSheet.create({
    carte: {
        flexGrow: 1,
        flexBasis: '46%',
        minWidth: 120,
        minHeight: 112,
        paddingHorizontal: 12,
        paddingVertical: 20,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },

    valeur: {
        width: '100%',
        fontFamily: polices.score,
        fontSize: tailles.scoreSecondaire,
        textAlign: 'center',
    },

    libelle: {
        color: couleurs.secondaire,
        fontFamily: polices.information,
        fontSize: tailles.petit,
        textAlign: 'center',
    },
});
