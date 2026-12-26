import {Modal, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import type {PartieActuelle} from '@/services/partieService';

type Props = {
    active: PartieActuelle;
    niveauCible: number;
    onAnnuler: () => void;
    onConfirmer: () => void;
};

export default function ConfirmationRejeu({
                                              active, niveauCible, onAnnuler, onConfirmer,
                                          }: Props) {
    const niveau = active.partie.niveau_actuel;
    const avertissement = active.action_attendue === 'continuer'
        ? `Tu as terminé le niveau ${niveau}. Le rejeu mettra fin à cette partie, mais tes niveaux débloqués resteront accessibles.`
        : `Tu abandonneras ta tentative au niveau ${niveau}. Pour y revenir, tu devras reprendre ce niveau à la première question. Tes meilleurs scores seront conservés.`;

    return (
        <Modal transparent visible animationType="fade" onRequestClose={onAnnuler}>
            <View style={styles.fond} accessibilityViewIsModal>
                <View style={styles.carte}>
                    <ScrollView contentContainerStyle={styles.contenu}>
                        <Text accessibilityRole="header" style={styles.titre}>
                            Rejouer le niveau {niveauCible} ?
                        </Text>
                        <Text style={styles.message}>{avertissement}</Text>
                        <Pressable accessibilityRole="button" onPress={onAnnuler} style={styles.bouton}>
                            <Text style={styles.texte}>Annuler</Text>
                        </Pressable>
                        <Pressable accessibilityRole="button" onPress={onConfirmer}
                                   style={[styles.bouton, styles.confirmer]}>
                            <Text style={styles.texte}>Abandonner et rejouer</Text>
                        </Pressable>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    fond: {
        flex: 1, justifyContent: 'center', alignItems: 'center',
        padding: 20, backgroundColor: '#000000BF',
    },
    carte: {
        width: '100%', maxWidth: 420, maxHeight: '90%',
        backgroundColor: '#1C1D22', borderRadius: 20,
        borderWidth: 1, borderColor: '#484951',
    },
    contenu: {padding: 22, gap: 14},
    titre: {fontWeight: '700', fontSize: 22, color: '#E8B84A'},
    message: {fontSize: 16, lineHeight: 24, color: '#F4F2ED'},
    bouton: {
        minHeight: 50, padding: 12, alignItems: 'center',
        justifyContent: 'center', backgroundColor: '#393A43', borderRadius: 12,
    },
    confirmer: {backgroundColor: '#B42335'},
    texte: {color: '#FFFFFF', fontSize: 16, textAlign: 'center', fontWeight: '700'},
});
