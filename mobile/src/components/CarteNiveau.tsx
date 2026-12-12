import {Pressable, Text, View} from 'react-native';

import type {Niveau} from '@/services/progressionService';
import {couleurs, styles} from '@/view/ProgressionView.styles';

type Props = {
    niveau: Niveau;
    actif: boolean;
    chargement: boolean;
    desactive: boolean;
    onJouer: () => void;
};

function determinerStatut(
    niveau: Niveau,
    actif: boolean,
    scoreMaximal: number,
) {
    if (!niveau.est_deverrouille) {
        return {
            libelle: 'VERROUILLÉ',
            couleur: couleurs.verrouille,
        };
    }

    if (niveau.meilleur_score >= scoreMaximal) {
        return {
            libelle: 'PARFAIT',
            couleur: couleurs.or,
        };
    }

    if (actif) {
        return {
            libelle: 'EN COURS',
            couleur: couleurs.bleu,
        };
    }

    if (niveau.est_reussi) {
        return {
            libelle: 'RÉUSSI',
            couleur: couleurs.vert,
        };
    }

    return {
        libelle: 'OUVERT',
        couleur: couleurs.bleu,
    };
}

export default function CarteNiveau({
                                        niveau,
                                        actif,
                                        chargement,
                                        desactive,
                                        onJouer,
                                    }: Props) {
    const scoreMaximal = niveau.numero_niveau === 6
        ? 20000
        : 7000;

    const progression = Math.min(
        100,
        Math.max(0, (niveau.meilleur_score / scoreMaximal) * 100),
    );

    const statut = determinerStatut(
        niveau,
        actif,
        scoreMaximal,
    );

    const jouable =
        niveau.est_deverrouille &&
        niveau.meilleur_score < scoreMaximal;

    const score = niveau.meilleur_score.toLocaleString('fr-FR');
    const maximum = scoreMaximal.toLocaleString('fr-FR');

    return (
        <Pressable
            accessibilityRole={jouable ? 'button' : 'text'}
            accessibilityLabel={
                `Niveau ${niveau.numero_niveau}, ${niveau.nom}, ` +
                `${score} points sur ${maximum}, ${statut.libelle}`
            }
            accessibilityState={{
                disabled: !jouable || desactive,
            }}
            disabled={!jouable || desactive}
            onPress={onJouer}
            style={({pressed}) => [
                styles.carte,
                pressed && styles.cartePressee,
            ]}
        >
            <View
                style={[
                    styles.cercle,
                    {backgroundColor: `${statut.couleur}20`},
                ]}
            >
                <Text style={[styles.numero, {color: statut.couleur}]}>
                    {niveau.numero_niveau}
                </Text>
            </View>

            <View style={styles.informations}>
                <Text style={styles.nomNiveau}>
                    {niveau.nom}
                </Text>

                <Text style={styles.scoreNiveau}>
                    {score} / {maximum}
                </Text>

                <View style={styles.barre}>
                    <View
                        style={[
                            styles.remplissage,
                            {
                                width: `${progression}%` as const,
                                backgroundColor: statut.couleur,
                            },
                        ]}
                    />
                </View>
            </View>

            <View style={styles.actionsNiveau}>
                <Text style={[styles.statut, { color: statut.couleur }]}>
                    {chargement ? 'Chargement…' : statut.libelle}
                </Text>

                {jouable && niveau.est_reussi && !actif && (
                    <Text style={styles.rejouer}>
                        ↻ Rejouer
                    </Text>
                )}
            </View>
        </Pressable>
    );
}