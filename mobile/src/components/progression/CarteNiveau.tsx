import {formaterNombre, formaterNiveau} from '@/utils/formatage';
import {Text, View} from 'react-native';

import BoutonPrincipal from '@/components/commun/BoutonPrincipal';
import PanneauSpatial from '@/components/commun/PanneauSpatial';
import TrajectoireVaisseau from '@/components/commun/TrajectoireVaisseau';

import type {Niveau} from '@/models/progression';

import {couleurs} from '@/theme/couleurs';
import {styles} from './CarteNiveau.styles';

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

export default function CarteNiveau({
                                        niveau,
                                        actif,
                                        chargement,
                                        desactive,
                                        onJouer,
                                    }: CarteNiveauProps) {
    const estBoss = niveau.numero_niveau === 6;

    const scoreMaximal = estBoss ? 20000 : 7000;

    const niveauParfait =
        niveau.meilleur_score >= scoreMaximal;

    const niveauJouable =
        niveau.est_deverrouille && !niveauParfait;

    const estRejeu = niveau.est_reussi && !actif;

    const progression =
        (niveau.meilleur_score / scoreMaximal) * 100;

    const statut = determinerStatutDuNiveau(
        niveau,
        actif,
        scoreMaximal,
    );

    const couleurPanneau =
        estBoss &&
        niveau.est_deverrouille &&
        !niveau.est_reussi &&
        !niveauParfait
            ? couleurs.rouge
            : statut.couleur;

    const numeroNiveau = formaterNiveau(niveau.numero_niveau);

    const libelleBouton = determinerLibelleBoutonNiveau(
        niveau,
        actif,
    );

    return (
        <PanneauSpatial
            style={styles.carte}
            couleurAccent={couleurPanneau}
            principal={estBoss || actif}
        >
            <View style={styles.enteteNiveau}>
                <Text
                    style={[
                        styles.numeroNiveau,
                        {color: couleurPanneau},
                    ]}
                >
                    {estBoss
                        ? 'BOSS FINAL'
                        : `NIVEAU ${numeroNiveau}`}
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

            <Text
                accessibilityRole="header"
                style={styles.nomNiveau}
            >
                {niveau.nom}
            </Text>

            {niveau.est_deverrouille ? (
                <>
                    <Text style={styles.scoreNiveau}>
                        {formaterNombre(niveau.meilleur_score)}
                        {' / '}
                        {formaterNombre(scoreMaximal)}
                        {' points'}
                    </Text>

                    <TrajectoireVaisseau
                        progression={progression}
                        couleur={statut.couleur}
                        libelleAccessibilite={
                            `Progression du niveau ${niveau.numero_niveau}`
                        }
                    />
                </>
            ) : (
                <Text style={styles.niveauVerrouille}>
                    Termine le niveau précédent pour débloquer cette mission.
                </Text>
            )}

            {niveauJouable && (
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
            )}
        </PanneauSpatial>
    );
}
