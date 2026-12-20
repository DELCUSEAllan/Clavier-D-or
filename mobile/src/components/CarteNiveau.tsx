import {Text, View} from 'react-native';

import BoutonPrincipal from '@/components/BoutonPrincipal';

import type {Niveau} from '@/services/progressionService';

import {couleurs} from '@/theme/couleurs';
import {styles} from '@/view/ProgressionView.styles';

type CarteNiveauProps = {
    niveau: Niveau;
    actif: boolean;
    chargement: boolean;
    desactive: boolean;
    onJouer: () => void;
};

function determinerStatutDuNiveau(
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

function determinerLibelleBoutonNiveau(
    niveau: Niveau,
    actif: boolean,
): string {
    if (actif) {
        return 'Reprendre le niveau';
    }

    if (niveau.est_reussi) {
        return 'Rejouer le niveau';
    }

    return 'Jouer le niveau';
}

function calculerPourcentageProgression(
    meilleurScore: number,
    scoreMaximal: number,
): number {
    return Math.min(
        100,
        Math.max(0, (meilleurScore / scoreMaximal) * 100),
    );
}

export default function CarteNiveau({
                                        niveau,
                                        actif,
                                        chargement,
                                        desactive,
                                        onJouer,
                                    }: CarteNiveauProps) {
    const scoreMaximal = niveau.numero_niveau === 6
        ? 20000
        : 7000;

    const progression = calculerPourcentageProgression(
        niveau.meilleur_score,
        scoreMaximal,
    );

    const statut = determinerStatutDuNiveau(
        niveau,
        actif,
        scoreMaximal,
    );

    const niveauJouable =
        niveau.est_deverrouille &&
        niveau.meilleur_score < scoreMaximal;

    const estRejeu = niveau.est_reussi && !actif;

    const score = niveau.meilleur_score.toLocaleString('fr-FR');

    const maximum = scoreMaximal.toLocaleString('fr-FR');

    const libelleBouton = determinerLibelleBoutonNiveau(
        niveau,
        actif,
    );

    return (
        <View style={styles.carte}>
            <View
                accessible
                accessibilityLabel={
                    `Niveau ${niveau.numero_niveau}, ${niveau.nom}, ` +
                    `${score} points sur ${maximum}, ${statut.libelle}`
                }
                style={styles.contenuCarte}
            >
                <View
                    style={[
                        styles.cercle,
                        {
                            backgroundColor: `${statut.couleur}20`,
                        },
                    ]}
                >
                    <Text
                        style={[
                            styles.numero,
                            {color: statut.couleur},
                        ]}
                    >
                        {niveau.numero_niveau}
                    </Text>
                </View>

                <View style={styles.informations}>
                    <Text style={styles.nomNiveau}>
                        {niveau.nom}
                    </Text>

                    <View style={styles.ligneScore}>
                        <Text style={styles.scoreNiveau}>
                            {score} / {maximum}
                        </Text>

                        <Text
                            style={[
                                styles.statut,
                                {color: statut.couleur},
                            ]}
                        >
                            {statut.libelle}
                        </Text>
                    </View>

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
            </View>

            {niveauJouable && (
                <View style={{marginTop: 16}}>
                    <BoutonPrincipal
                        libelle={libelleBouton}
                        libelleAccessibilite={
                            `${libelleBouton} ${niveau.numero_niveau}, ${niveau.nom}`
                        }
                        variante={
                            estRejeu
                                ? 'recompense'
                                : 'principal'
                        }
                        desactive={desactive}
                        chargement={chargement}
                        onPress={onJouer}
                    />
                </View>
            )}
        </View>
    );
}