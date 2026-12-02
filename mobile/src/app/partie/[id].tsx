import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSession } from '@/context/SessionContext';
import { recupererQuestionSuivante } from '@/services/partieService';
import type { ReponseQuestionSuivante } from '@/services/partieService';
import { styles } from '@/view/AccueilView.styles';

export default function EcranPartie() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const partieId = Number(id);
    const idValide = /^\d+$/.test(id ?? '') &&
        Number.isSafeInteger(partieId) && partieId > 0;
    const { session } = useSession();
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
                if (actif) setLecture({ partieId, jeton, resultat });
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
            <Link href="/" style={styles.marque}>Retour à l’accueil</Link>
            <Text accessibilityRole="header" style={styles.titre}>Partie</Text>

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
                <View style={{ marginTop: 24, gap: 12 }}>
                    <Text style={styles.marque}>QUESTION {resultat.question.ordre}</Text>

                    <View style={[styles.cartePartie, { marginTop: 0 }]}>
                        <Text style={[styles.infoPartie, {
                            color: '#F4F2ED',
                            fontSize: 20,
                            fontWeight: '700',
                        }]}>
                            {resultat.question.intitule?.trim() || 'Énoncé indisponible.'}
                        </Text>
                    </View>

                    {resultat.question.propositions.map((proposition, index) => (
                        <View
                            key={index}
                            style={[styles.cartePartie, {
                                marginTop: 0,
                                flexDirection: 'row',
                                alignItems: 'center',
                            }]}
                        >
                            <Text style={styles.marque}>{String.fromCharCode(65 + index)}</Text>
                            <Text style={[styles.infoPartie, { flex: 1, color: '#F4F2ED' }]}>
                                {proposition}
                            </Text>
                        </View>
                    ))}
                </View>
            )}
        </SafeAreaView>
    );
}