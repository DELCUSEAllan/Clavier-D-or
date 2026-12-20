import {ActivityIndicator, Pressable, ScrollView, Text, View,} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import LogoClavierOr from '@/components/LogoClavierOr';
import CarteStatistique from '@/components/CarteStatistique';

import {useProfilController} from '@/controller/useProfilController';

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

                <Text accessibilityRole="header" style={styles.titre}>
                    Mon profil
                </Text>

                <View style={[styles.carte, styles.identite]}>
                    <View style={styles.avatar}>
                        <Text style={styles.initiale}>
                            {initialeUtilisateur}
                        </Text>
                    </View>

                    <View style={styles.informationsUtilisateur}>
                        <Text style={styles.pseudo}>
                            {utilisateur.pseudo}
                        </Text>

                        <Text style={styles.email}>
                            {utilisateur.email}
                        </Text>
                    </View>
                </View>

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
                        <View style={styles.carteScore}>
                            <Text style={styles.libelleScore}>
                                SCORE GLOBAL
                            </Text>

                            <Text style={styles.valeurScore}>
                                {statistiques.score_global.toLocaleString('fr-FR')}

                                <Text style={styles.scoreMaximal}>
                                    {' / '}
                                    {scoreMaximalGlobal.toLocaleString('fr-FR')}
                                </Text>
                            </Text>

                            <View
                                accessibilityRole="progressbar"
                                accessibilityLabel="Progression du score global"
                                accessibilityValue={{
                                    min: 0,
                                    max: 100,
                                    now: Math.round(pourcentageScoreGlobal),
                                }}
                                style={styles.barreProgression}
                            >
                                <View
                                    style={[
                                        styles.progressionScore,
                                        {
                                            width: `${pourcentageScoreGlobal}%`,
                                        },
                                    ]}
                                />
                            </View>

                            <Text style={styles.pourcentageScore}>
                                {pourcentageScoreGlobal.toLocaleString(
                                    'fr-FR',
                                    {maximumFractionDigits: 1},
                                )} % du score maximal
                            </Text>
                        </View>

                        <View style={styles.grilleStatistiques}>
                            <CarteStatistique
                                libelle="Parties jouées"
                                valeur={statistiques.nombre_parties}
                            />

                            <CarteStatistique
                                libelle="Niveau maximal"
                                valeur={
                                    statistiques.niveau_maximal_atteint || '—'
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
                                valeur={
                                    statistiques.meilleur_score_partie
                                        .toLocaleString('fr-FR')
                                }
                                couleur={couleurs.bleu}
                            />
                        </View>
                    </>
                )}

                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Consulter le journal de bord"
                    accessibilityState={{disabled: enCours}}
                    disabled={enCours}
                    onPress={ouvrirJournalDeBord}
                    style={({pressed}) => [
                        styles.boutonHistorique,
                        (pressed || enCours) && styles.boutonPresse,
                    ]}
                >
                    <Text style={styles.texteHistorique}>
                        Consulter mon journal de bord
                    </Text>
                </Pressable>

                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Télécharger mon rapport de mission PDF"
                    accessibilityState={{
                        disabled: enCours || telechargementEnCours,
                        busy: telechargementEnCours,
                    }}
                    disabled={enCours || telechargementEnCours}
                    onPress={gererTelechargementRapportMission}
                    style={({pressed}) => [
                        styles.boutonRapport,
                        (pressed || enCours || telechargementEnCours)
                        && styles.boutonPresse,
                    ]}
                >
                    {telechargementEnCours ? (
                        <ActivityIndicator
                            size="small"
                            color={couleurs.or}
                        />
                    ) : (
                        <Text style={styles.texteRapport}>
                            Télécharger mon rapport de mission !
                        </Text>
                    )}
                </Pressable>

                <Pressable
                    accessibilityRole="button"
                    accessibilityState={{
                        disabled: enCours || telechargementEnCours,
                    }}
                    disabled={enCours || telechargementEnCours}
                    onPress={gererDeconnexion}
                    style={({pressed}) => [
                        styles.boutonDeconnexion,
                        (pressed || enCours) && styles.boutonPresse,
                    ]}
                >
                    <Text style={styles.texteDeconnexion}>
                        {enCours
                            ? 'Déconnexion…'
                            : 'Se déconnecter'}
                    </Text>
                </Pressable>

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