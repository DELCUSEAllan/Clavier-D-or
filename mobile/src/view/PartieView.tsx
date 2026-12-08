import {Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import BoutonPrincipal from '@/components/BoutonPrincipal';
import EntetePartie from '@/components/EntetePartie';
import {usePartie} from '@/hooks/usePartie';
import JokerPartie from '@/components/JokerPartie';

import BilanNiveauView from './BilanNiveauView';
import ReponsesQuestionView from './ReponsesQuestionView';
import {styles} from './PartieView.styles';

type Props = {
    partieId: number;
    jeton?: string;
};

export default function PartieView({partieId, jeton}: Props) {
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
    } = usePartie(partieId, jeton);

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
                numeroQuestion={numeroQuestion}
                totalQuestions={totalQuestions}
                viesRestantes={viesRestantes}
                score={score}
                jokersRestants={jokersRestants}
            />

            {!idValide ? (
                <Text style={styles.infoPartie}>
                    Partie invalide.
                </Text>
            ) : !jeton ? (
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
                    <View style={styles.carteQuestion}>
                        <Text style={styles.badge}>
                            {resultat.question.type_question === 'VF'
                                ? 'Vrai / Faux'
                                : resultat.question.type_question || 'Question'}
                        </Text>

                        <Text style={styles.enonce}>
                            {resultat.question.intitule?.trim() || 'Énoncé indisponible.'}
                        </Text>
                    </View>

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