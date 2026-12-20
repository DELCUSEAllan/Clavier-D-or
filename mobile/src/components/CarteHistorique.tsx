import {StyleSheet, Text, View} from 'react-native';

import type {PartieHistorique} from '@/models/statistiques';

import {couleurs} from '@/theme/couleurs';
import {tailles} from '@/theme/tailles';

type CarteHistoriqueProps = {
    partie: PartieHistorique;
};

const informationsStatuts = {
    gagnee: {
        libelle: 'Victoire',
        couleur: couleurs.vert,
    },
    perdue: {
        libelle: 'Défaite',
        couleur: couleurs.rouge,
    },
    abandonnee: {
        libelle: 'Abandon',
        couleur: couleurs.secondaire,
    },
    rejeu_reussi: {
        libelle: 'Rejeu réussi',
        couleur: couleurs.or,
    },
};

const nomsRoles = {
    front: 'Front-end',
    back: 'Back-end',
    mobile: 'Mobile',
};

function formaterDatePartie(date: string): string {
    return new Date(date).toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function CarteHistorique({
                                            partie,
                                        }: CarteHistoriqueProps) {
    const statut = informationsStatuts[partie.statut];

    return (
        <View style={styles.carte}>
            <View style={styles.entete}>
                <Text style={styles.typePartie}>
                    {partie.est_rejeu ? 'REJEU' : 'PARTIE'}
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

            <Text style={styles.niveau}>
                Niveau {partie.niveau_atteint}
                {partie.theme ? ` · ${partie.theme}` : ''}
            </Text>

            <Text style={styles.information}>
                Rôle : {nomsRoles[partie.role]}
            </Text>

            <Text style={styles.information}>
                Bonnes réponses : {partie.questions_correctes}
            </Text>

            <View style={styles.separateur}/>

            <View style={styles.pied}>
                <Text style={styles.date}>
                    {formaterDatePartie(
                        partie.date_fin ?? partie.date_debut,
                    )}
                </Text>

                <Text style={styles.score}>
                    {partie.score_total.toLocaleString('fr-FR')} pts
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    carte: {
        backgroundColor: couleurs.carte,
        borderColor: couleurs.bordure,
        borderWidth: 1,
        borderRadius: 16,
        padding: 18,
        gap: 8,
    },

    entete: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
    },

    typePartie: {
        color: couleurs.bleu,
        fontSize: tailles.petit,
        fontWeight: '700',
        letterSpacing: 1,
    },

    statut: {
        fontSize: tailles.texte,
        fontWeight: '700',
    },

    niveau: {
        color: couleurs.texte,
        fontSize: 18,
        fontWeight: '700',
        marginVertical: 4,
    },

    information: {
        color: couleurs.secondaire,
        fontSize: tailles.texte,
    },

    separateur: {
        height: 1,
        backgroundColor: couleurs.bordure,
        marginVertical: 6,
    },

    pied: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
    },

    date: {
        color: couleurs.secondaire,
        fontSize: tailles.petit,
    },

    score: {
        color: couleurs.or,
        fontSize: 18,
        fontWeight: '700',
    },
});