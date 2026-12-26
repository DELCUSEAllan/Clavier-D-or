import {StyleSheet, Text} from 'react-native';

import BoutonPrincipal from '@/components/commun/BoutonPrincipal';
import PanneauSpatial from '@/components/commun/PanneauSpatial';

import type {EtatJoker, RoleJoueur,} from '@/services/partieService';

import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';
import {tailles} from '@/theme/tailles';

type JokerPartieProps = {
    role: RoleJoueur;
    joker: EtatJoker;
    jokersRestants: number;
    chargement: boolean;
    desactive: boolean;
    onUtiliser: () => void;
};

const libelles: Record<RoleJoueur, string> = {
    front: 'Changer de question',
    back: 'Obtenir une seconde tentative',
    mobile: 'Obtenir un indice',
};

export default function JokerPartie({
                                        role,
                                        joker,
                                        jokersRestants,
                                        chargement,
                                        desactive,
                                        onUtiliser,
                                    }: JokerPartieProps) {
    let messageJoker = '';

    if (joker.premiere_lettre !== null) {
        messageJoker =
            `La bonne réponse commence par « ${joker.premiere_lettre} ».`;
    } else if (joker.protection_active) {
        messageJoker =
            'Protection activée : tu disposes d’une seconde tentative.';
    } else if (joker.rattrapage_utilise) {
        messageJoker =
            'Mauvaise réponse ! Tu peux réessayer sans perdre de vie.';
    }

    if (messageJoker !== '') {
        return (
            <PanneauSpatial
                couleurAccent={couleurs.or}
                style={styles.panneau}
            >
                <Text style={styles.titre}>
                    JOKER ACTIVÉ
                </Text>

                <Text
                    accessibilityLiveRegion="polite"
                    style={styles.message}
                >
                    {messageJoker}
                </Text>
            </PanneauSpatial>
        );
    }

    const indisponible =
        desactive ||
        chargement ||
        jokersRestants <= 0 ||
        joker.utilise;

    let libelle = `Joker : ${libelles[role]}`;

    if (chargement) {
        libelle = 'Activation…';
    } else if (jokersRestants <= 0) {
        libelle = 'Aucun joker disponible';
    } else if (joker.utilise) {
        libelle = 'Joker déjà utilisé';
    }

    return (
        <BoutonPrincipal
            libelle={libelle}
            variante="recompense"
            desactive={indisponible}
            chargement={chargement}
            onPress={onUtiliser}
        />
    );
}

const styles = StyleSheet.create({
    panneau: {
        padding: 16,
        gap: 8,
    },

    titre: {
        color: couleurs.or,
        fontFamily: polices.sousTitre,
        fontSize: tailles.petit,
        letterSpacing: 1.5,
    },

    message: {
        color: couleurs.texte,
        fontFamily: polices.texteAccentue,
        fontSize: tailles.texte,
        lineHeight: 22,
    },
});