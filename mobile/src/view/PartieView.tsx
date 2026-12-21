import {Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import BoutonPrincipal from '@/components/BoutonPrincipal';
import EntetePartie from '@/components/EntetePartie';
import {usePartie} from '@/hooks/usePartie';
import JokerPartie from '@/components/JokerPartie';

import BilanNiveauView from './BilanNiveauView';
import ReponsesQuestionView from './ReponsesQuestionView';
import {styles} from './PartieView.styles';

import type {RequeteAuthentifiee} from '@/services/apiService';

import PanneauSpatial from '@/components/PanneauSpatial';

import {couleurs} from '@/theme/couleurs';

type Props = {
    partieId: number;
    requete: RequeteAuthentifiee | null;
};

export default function PartieView({ partieId, requete }: Props) {
    const {
        resultat,
        questionEnCours,
        niveauActuel,
        totalQuestions,
        numeroQuestion,
        viesRestantes,
        score,
        jokersRestants,
        choix,
        correction,
        envoi,
        erreurEnvoi,
        chargeQuestion,
        voirBilan,
        niveauSuivantDemarre,
        peutAvancer,
        setChoix,
        setVoirBilan,
        validerReponse,
        passerQuestionSuivante,
        lancerNiveauSuivant,
        activationJoker,
        activerJoker,
    } = usePartie(partieId, requete);

    const idValide = Number.isSafeInteger(partieId) && partieId > 0;

    if (
        voirBilan &&
        correction?.statut_partie === 'niveau_reussi' &&
        questionEnCours
    ) {
        const niveauSuivant = niveauActuel + 1;

        return (
            <BilanNiveauView
                niveauSuivant={niveauSuivant}
                totalQuestions={totalQuestions}
                bonnesReponses={correction.bonnes_reponses_niveau}
                pointsGagnes={correction.bonnes_reponses_niveau * 1000}
                viesRestantes={viesRestantes}
                erreur={erreurEnvoi}
                chargement={chargeQuestion}
                libelleContinuer={
                    chargeQuestion
                        ? 'Chargement…'
                        : niveauSuivantDemarre
                            ? 'Réessayer de charger la question'
                            : `Continuer vers le niveau ${niveauSuivant}`
                }
                onContinuer={lancerNiveauSuivant}
            />
        );
    }

    return (
        <SafeAreaView style={styles.ecran}>
            <EntetePartie
                afficherStatistiques={questionEnCours !== null}
                niveauActuel={niveauActuel}
                theme={questionEnCours?.theme ?? null}
                numeroQuestion={numeroQuestion}
                totalQuestions={totalQuestions}
                viesRestantes={viesRestantes}
                score={score}
                jokersRestants={jokersRestants}
                role={questionEnCours?.role ?? null}
            />

            {!idValide ? (
                <Text style={styles.infoPartie}>
                    Partie invalide.
                </Text>
            ) : !requete ? (
                <Text style={styles.infoPartie}>
                    Connecte-toi pour jouer.
                </Text>
            ) : !resultat ? (
                <Text style={styles.infoPartie}>
                    Chargement de la question…
                </Text>
            ) : 'erreur' in resultat ? (
                <Text style={styles.infoPartie}>
                    {resultat.erreur}
                </Text>
            ) : resultat.terminee ? (
                <Text style={styles.infoPartie}>
                    {resultat.message}
                </Text>
            ) : (
                <View style={styles.contenu}>
                    <PanneauSpatial
                        couleurAccent={couleurs.or}
                        style={styles.carteQuestion}
                    >
                        <Text style={styles.badge}>
                            {resultat.question.type_question === 'VF'
                                ? 'VRAI / FAUX'
                                : resultat.question.type_question || 'QUESTION'}
                        </Text>

                        <Text
                            accessibilityRole="header"
                            style={styles.enonce}
                        >
                            {resultat.question.intitule?.trim()
                                || 'Énoncé indisponible.'}
                        </Text>
                    </PanneauSpatial>

                    <ReponsesQuestionView
                        propositions={resultat.question.propositions}
                        choix={choix}
                        correction={correction}
                        envoi={envoi}
                        erreur={erreurEnvoi}
                        onChoisir={setChoix}
                        onValider={validerReponse}
                        activationJoker={activationJoker}
                    >
                        <JokerPartie
                            role={resultat.role}
                            joker={resultat.joker}
                            jokersRestants={jokersRestants}
                            chargement={activationJoker}
                            desactive={envoi}
                            onUtiliser={activerJoker}
                        />
                    </ReponsesQuestionView>

                    {peutAvancer && (
                        <BoutonPrincipal
                            libelle={chargeQuestion ? 'Chargement…' : 'Question suivante'}
                            desactive={chargeQuestion}
                            onPress={passerQuestionSuivante}
                        />
                    )}

                    {correction && !peutAvancer && (
                        correction.statut_partie === 'niveau_reussi' ? (
                            <BoutonPrincipal
                                libelle="Voir le résultat"
                                onPress={() => setVoirBilan(true)}
                            />
                        ) : (
                            <Text style={styles.infoPartie}>
                                Partie terminée.
                            </Text>
                        )
                    )}
                </View>
            )}
        </SafeAreaView>
    );
}