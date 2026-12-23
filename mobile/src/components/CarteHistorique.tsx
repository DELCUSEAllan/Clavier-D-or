import {Image, StyleSheet, Text, View} from 'react-native';

import PanneauSpatial from '@/components/PanneauSpatial';
import type {PartieHistorique} from '@/models/statistiques';
import {couleurs} from '@/theme/couleurs';
import {polices} from '@/theme/polices';
import {tailles} from '@/theme/tailles';

const statuts = {
    gagnee: {libelle: 'Victoire', couleur: couleurs.vert},
    perdue: {libelle: 'Défaite', couleur: couleurs.rouge},
    abandonnee: {libelle: 'Abandon', couleur: couleurs.secondaire},
    rejeu_reussi: {libelle: 'Rejeu réussi', couleur: couleurs.or},
};

const roles = {
    front: {
        nom: 'Front-end',
        image: require('../../assets/images/roles/front.png'),
    },
    back: {
        nom: 'Back-end',
        image: require('../../assets/images/roles/back.png'),
    },
    mobile: {
        nom: 'Mobile',
        image: require('../../assets/images/roles/mobile.png'),
    },
};

function formaterDatePartie(date: string) {
    return new Date(date).toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

type CarteHistoriqueProps = {
    partie: PartieHistorique;
};

export default function CarteHistorique({partie}: CarteHistoriqueProps) {
    const statut = statuts[partie.statut];
    const role = roles[partie.role];

    return (
        <PanneauSpatial couleurAccent={statut.couleur} style={styles.carte}>
            <View style={[styles.ligne, styles.entete]}>
                <Text style={styles.typePartie}>
                    {partie.est_rejeu ? 'REJEU' : 'PARTIE'}
                </Text>
                <Text style={[styles.statut, {color: statut.couleur}]}>
                    {statut.libelle}
                </Text>
            </View>

            <Text style={styles.niveau}>
                Niveau {String(partie.niveau_atteint).padStart(2, '0')}
                {partie.theme ? ' · ' + partie.theme : ''}
            </Text>

            <View style={styles.role}>
                <Image
                    source={role.image}
                    style={styles.image}
                    resizeMode="contain"
                    accessible={false}
                />
                <View style={styles.details}>
                    <Text style={styles.nomRole}>{role.nom}</Text>
                    <Text style={styles.information}>
                        Bonnes réponses : {partie.questions_correctes}
                    </Text>
                </View>
            </View>

            <View style={[styles.ligne, styles.pied]}>
                <Text style={styles.information}>
                    {formaterDatePartie(partie.date_fin ?? partie.date_debut)}
                </Text>
                <Text style={styles.score}>
                    {partie.score_total.toLocaleString('fr-FR')} pts
                </Text>
            </View>
        </PanneauSpatial>
    );
}

const styles = StyleSheet.create({
    carte: {padding: 18, gap: 12},
    ligne: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
    },
    entete: {paddingRight: 16},
    typePartie: {
        color: couleurs.bleu,
        fontFamily: polices.information,
        fontSize: tailles.petit,
        letterSpacing: 1.2,
    },
    statut: {fontFamily: polices.sousTitre, fontSize: tailles.texte},
    niveau: {
        color: couleurs.texte,
        fontFamily: polices.titre,
        fontSize: 17,
    },
    role: {flexDirection: 'row', alignItems: 'center', gap: 12},
    image: {width: 42, height: 42, flexShrink: 0},
    details: {flex: 1, minWidth: 0, gap: 4},
    nomRole: {
        color: couleurs.texte,
        fontFamily: polices.texteAccentue,
        fontSize: tailles.texte,
    },
    information: {
        color: couleurs.secondaire,
        fontFamily: polices.texte,
        fontSize: tailles.petit,
    },
    pied: {
        borderTopWidth: 1,
        borderTopColor: couleurs.bordurePanneau,
        paddingTop: 12,
    },
    score: {
        color: couleurs.or,
        fontFamily: polices.score,
        fontSize: 18,
    },
});
