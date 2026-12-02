import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSession } from '@/context/SessionContext';
import { recupererQuestionSuivante } from '@/services/partieService';
import type { ReponseQuestionSuivante } from '@/services/partieService';
import { styles } from '@/view/PartieView.styles';

export default function EcranPartie() {
    const {id} = useLocalSearchParams<{ id: string }>();
    const partieId = Number(id);
    const idValide = /^\d+$/.test(id ?? '') &&
        Number.isSafeInteger(partieId) && partieId > 0;
    const {session} = useSession();
    const jeton = session?.authentification.jeton_acces;

    const [lecture, setLecture] = useState<{
        partieId: number;
        jeton: string;
        resultat: ReponseQuestionSuivante | { erreur: string };
    } | null>(null);

    const resultat = lecture?.partieId === partieId && lecture.jeton === jeton
        ? lecture.resultat
        : null;

    useEffect(() => {
        if (!jeton || !idValide) return;

        let actif = true;

        recupererQuestionSuivante(jeton, partieId)
            .then((resultat) => {
                if (actif) setLecture({partieId, jeton, resultat});
            })
            .catch((erreur: unknown) => {
                if (!actif) return;

                setLecture({
                    partieId,
                    jeton,
                    resultat: {
                        erreur: erreur instanceof Error
                            ? erreur.message
                            : 'Impossible de charger la question.',
                    },
                });
            });

        return () => {
            actif = false;
        };
    }, [idValide, jeton, partieId]);

    return (
        <SafeAreaView style={styles.ecran}>
            <View style={styles.entete}>
                <View style={styles.enteteTexte}>
                    <Text accessibilityRole="header" style={styles.titre}>Partie</Text>
                    {resultat && !('erreur' in resultat) && !resultat.terminee && (
                        <Text style={styles.infoPartie}>
                            Question {resultat.question.ordre}
                        </Text>
                    )}
                </View>

                <Link
                    href="/"
                    style={styles.retour}
                    accessibilityLabel="Retour à l’accueil"
                    onPress={(event) => {
                        if (typeof HTMLElement !== 'undefined' && event.currentTarget instanceof HTMLElement) {
                            event.currentTarget.blur();
                        }
                    }}
                >
                    ‹
                </Link>
            </View>

            {!idValide ? (
                <Text style={styles.infoPartie}>Partie invalide.</Text>
            ) : !jeton ? (
                <Text style={styles.infoPartie}>Connecte-toi pour jouer.</Text>
            ) : !resultat ? (
                <Text style={styles.infoPartie}>Chargement de la question…</Text>
            ) : 'erreur' in resultat ? (
                <Text style={styles.infoPartie}>{resultat.erreur}</Text>
            ) : resultat.terminee ? (
                <Text style={styles.infoPartie}>{resultat.message}</Text>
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

                    {resultat.question.propositions.map((proposition, index) => (
                        <View key={index} style={styles.proposition}>
                            <Text style={styles.lettre}>
                                {String.fromCharCode(65 + index)}
                            </Text>
                            <Text style={styles.texteProposition}>{proposition}</Text>
                        </View>
                    ))}
                </View>
            )}
        </SafeAreaView>
    );
}