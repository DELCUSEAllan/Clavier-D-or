import { Pressable, Text, View } from 'react-native';

import type { EtatJoker, RoleJoueur } from '@/services/partieService';
import { styles } from '@/view/PartieView.styles';

type Props = {
    role: RoleJoueur;
    joker: EtatJoker;
    jokersRestants: number;
    chargement: boolean;
    desactive: boolean;
    onUtiliser: () => void;
};

const libelles: Record<RoleJoueur, string> = {
    front: 'Changer la question',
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
                                    }: Props) {
    if (joker.premiere_lettre !== null) {
        return (
            <View style={styles.encadreJoker}>
                <Text accessibilityLiveRegion="polite" style={styles.texteJoker}>
                    ◆ La bonne réponse commence par « {joker.premiere_lettre} ».
                </Text>
            </View>
        );
    }

    if (joker.protection_active) {
        return (
            <View style={styles.encadreJoker}>
                <Text accessibilityLiveRegion="polite" style={styles.texteJoker}>
                    ◆ Protection activée : tu disposes d’une seconde tentative.
                </Text>
            </View>
        );
    }

    if (joker.rattrapage_utilise) {
        return (
            <View style={styles.encadreJoker}>
                <Text accessibilityLiveRegion="polite" style={styles.texteJoker}>
                    ◆ Mauvaise réponse ! Ton joker te permet de réessayer sans perdre de vie.
                </Text>
            </View>
        );
    }

    const indisponible =
        desactive || chargement || jokersRestants <= 0 || joker.utilise;

    return (
        <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: indisponible }}
            disabled={indisponible}
            onPress={onUtiliser}
            style={[
                styles.boutonJoker,
                indisponible && styles.jokerDesactive,
            ]}
        >
            <Text style={styles.texteJoker}>
                ◆ {chargement
                ? 'Activation…'
                : jokersRestants <= 0
                    ? 'Aucun joker disponible'
                    : `Utiliser le joker : ${libelles[role].toLowerCase()}`}
            </Text>
        </Pressable>
    );
}