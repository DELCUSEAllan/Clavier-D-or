import {
    ActivityIndicator,
    ScrollView,
    Text,
    View,
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import {ReglagesMusique} from '@/components/multimedia/Musique';
import BoutonPrincipal from '@/components/commun/BoutonPrincipal';
import CarteStatistique from '@/components/profil/CarteStatistique';
import LogoClavierOr from '@/components/commun/LogoClavierOr';
import PanneauSpatial from '@/components/commun/PanneauSpatial';
import TrajectoireVaisseau from '@/components/commun/TrajectoireVaisseau';

import {useProfilController} from '@/controllers/useProfilController';

import {couleurs} from '@/theme/couleurs';
import {styles} from './ProfilView.styles';

export default function ProfilView() {
    const {
        utilisateur,
        initialeUtilisateur,
        statistiques,
        nombreAbandons,
        scoreMaximalGlobal,
        pourcentageScoreGlobal,
        chargementStatistiques,
        erreurStatistiques,
        enCours,
        messageErreur,
        telechargementEnCours,
        gererTelechargementRapportMission,
        ouvrirJournalDeBord,
        gererDeconnexion,
    } = useProfilController();

    if (!utilisateur) {
        return null;
    }

    return (
        <SafeAreaView
            style={styles.ecran}
            edges={['top', 'left', 'right']}
        >
            <ScrollView
                contentContainerStyle={styles.contenu}
                showsVerticalScrollIndicator={false}
            >
                <LogoClavierOr/>

                <Text
                    accessibilityRole="header"
                    style={styles.titre}
                >
                    Mon profil
                </Text>

                <PanneauSpatial
                    style={styles.identite}
                    couleurAccent={couleurs.bleu}
                >
                    <View style={styles.avatar}>
                        <Text style={styles.initiale}>
                            {initialeUtilisateur}
                        </Text>
                    </View>

                    <View style={styles.informationsUtilisateur}>
                        <Text style={styles.libellePilote}>
                            IDENTITÉ DU PILOTE
                        </Text>

                        <Text style={styles.pseudo}>
                            {utilisateur.pseudo}
                        </Text>

                        <Text style={styles.email}>
                            {utilisateur.email}
                        </Text>
                    </View>
                </PanneauSpatial>

                <Text
                    accessibilityRole="header"
                    style={styles.titreSection}
                >
                    Mes statistiques
                </Text>

                {chargementStatistiques && !statistiques && (
                    <View style={styles.chargement}>
                        <ActivityIndicator
                            size="large"
                            color={couleurs.or}
                            accessibilityLabel="Chargement des statistiques"
                        />
                    </View>
                )}

                {erreurStatistiques !== '' && (
                    <Text
                        accessibilityRole="alert"
                        style={styles.erreur}
                    >
                        {erreurStatistiques}
                    </Text>
                )}

                {statistiques && (
                    <>
                        <PanneauSpatial
                            principal
                            couleurAccent={couleurs.or}
                            style={styles.carteScore}
                        >
                            <Text style={styles.libelleScore}>
                                SCORE GLOBAL
                            </Text>

                            <Text style={styles.valeurScore}>
                                {statistiques.score_global.toLocaleString(
                                    'fr-FR',
                                )}
                            </Text>

                            <Text style={styles.scoreMaximal}>
                                sur {scoreMaximalGlobal.toLocaleString(
                                'fr-FR',
                            )} points
                            </Text>

                            <View style={styles.trajectoire}>
                                <TrajectoireVaisseau
                                    progression={pourcentageScoreGlobal}
                                    couleur={couleurs.or}
                                />
                            </View>

                            <Text style={styles.pourcentageScore}>
                                {pourcentageScoreGlobal.toLocaleString(
                                    'fr-FR',
                                    {maximumFractionDigits: 1},
                                )} % du score maximal
                            </Text>
                        </PanneauSpatial>

                        <View style={styles.grilleStatistiques}>
                            <CarteStatistique
                                libelle="Parties jouées"
                                valeur={statistiques.nombre_parties}
                            />

                            <CarteStatistique
                                libelle="Niveau maximal"
                                valeur={
                                    statistiques.niveau_maximal_atteint
                                    || '—'
                                }
                                couleur={couleurs.or}
                            />

                            <CarteStatistique
                                libelle="Victoires"
                                valeur={statistiques.victoires}
                                couleur={couleurs.vert}
                            />

                            <CarteStatistique
                                libelle="Défaites"
                                valeur={statistiques.defaites}
                                couleur={couleurs.rouge}
                            />

                            <CarteStatistique
                                libelle="Abandons"
                                valeur={nombreAbandons}
                                couleur={couleurs.secondaire}
                            />

                            <CarteStatistique
                                libelle="Record en partie"
                                valeur={statistiques.meilleur_score_partie}
                                couleur={couleurs.bleu}
                            />
                        </View>
                    </>
                )}

                <View style={styles.actionsProfil}>
                    <BoutonPrincipal
                        libelle="Consulter mon journal de bord"
                        variante="secondaire"
                        desactive={enCours}
                        onPress={ouvrirJournalDeBord}
                    />

                    <BoutonPrincipal
                        libelle="Télécharger mon rapport de mission"
                        libelleAccessibilite="Télécharger mon rapport de mission PDF"
                        variante="recompense"
                        desactive={enCours}
                        chargement={telechargementEnCours}
                        onPress={gererTelechargementRapportMission}
                    />

                    <ReglagesMusique/>

                    <BoutonPrincipal
                        libelle="Se déconnecter"
                        variante="danger"
                        desactive={telechargementEnCours}
                        chargement={enCours}
                        onPress={gererDeconnexion}
                    />
                </View>

                {messageErreur !== '' && (
                    <Text
                        accessibilityRole="alert"
                        style={styles.erreur}
                    >
                        {messageErreur}
                    </Text>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
