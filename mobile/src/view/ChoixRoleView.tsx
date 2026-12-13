import {useState} from 'react';
import {Pressable, ScrollView, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {router, useLocalSearchParams} from 'expo-router';

import BoutonPrincipal from '@/components/BoutonPrincipal';
import {useSession} from '@/context/SessionContext';

import {demarrerPartie, type RoleJoueur,} from '@/services/partieService';

import {couleurs, styles} from './ChoixRoleView.styles';

type Role = {
    id: RoleJoueur;
    nom: string;
    description: string;
    joker: string;
    icone: string;
    couleur: string;
    fond: string;
};

const roles: Role[] = [
    {
        id: 'front',
        nom: 'Front-end',
        description: 'Interface, HTML, CSS et JavaScript.',
        joker: 'Changer de question',
        icone: '</>',
        couleur: couleurs.bleu,
        fond: '#172A49',
    },
    {
        id: 'back',
        nom: 'Back-end',
        description: 'API, bases de données et logique métier.',
        joker: 'Seconde tentative',
        icone: 'DB',
        couleur: couleurs.vert,
        fond: '#12352D',
    },
    {
        id: 'mobile',
        nom: 'Mobile',
        description: 'Applications Android, iOS et ergonomie.',
        joker: 'Obtenir un indice',
        icone: 'APP',
        couleur: couleurs.or,
        fond: '#352D19',
    },
];

export default function ChoixRoleView() {
    const {requeteAuthentifiee} = useSession();

    const {niveau} = useLocalSearchParams<{
        niveau?: string;
    }>();

    const [roleChoisi, setRoleChoisi] = useState<Role>(roles[0]);
    const [enCours, setEnCours] = useState(false);
    const [erreur, setErreur] = useState('');

    function retourner() {
        if (enCours) return;

        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/');
        }
    }

    async function commencerPartie() {
        if (!requeteAuthentifiee || enCours) return;

        const numeroNiveau =
            niveau === undefined ? undefined : Number(niveau);

        if (
            numeroNiveau !== undefined &&
            (
                !Number.isSafeInteger(numeroNiveau) ||
                numeroNiveau < 1 ||
                numeroNiveau > 6
            )
        ) {
            setErreur('Ce niveau est invalide.');
            return;
        }

        setEnCours(true);
        setErreur('');

        try {
            const resultat = await demarrerPartie(
                requeteAuthentifiee,
                roleChoisi.id,
                numeroNiveau,
            );

            if (resultat.type === 'existante') {
                router.replace('/');
                return;
            }

            router.replace({
                pathname: '/partie/[id]',
                params: {
                    id: String(resultat.partieId),
                },
            });
        } catch (erreur) {
            setErreur(
                erreur instanceof Error
                    ? erreur.message
                    : 'Impossible de démarrer la partie.',
            );
        } finally {
            setEnCours(false);
        }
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
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Retour"
                    style={styles.retour}
                    onPress={retourner}
                    disabled={enCours}
                >
                    <Text style={styles.fleche}>‹</Text>
                </Pressable>

                <Text accessibilityRole="header" style={styles.titre}>
                    Choisis ton rôle
                </Text>

                <Text style={styles.sousTitre}>
                    Ton rôle détermine le joker disponible pendant la partie.
                </Text>

                <View style={styles.listeRoles}>
                    {roles.map((role) => {
                        const selectionne = roleChoisi.id === role.id;

                        return (
                            <Pressable
                                key={role.id}
                                accessibilityRole="radio"
                                accessibilityState={{
                                    checked: selectionne,
                                    disabled: enCours,
                                }}
                                disabled={enCours}
                                onPress={() => setRoleChoisi(role)}
                                style={[
                                    styles.carteRole,
                                    selectionne && styles.carteSelectionnee,
                                ]}
                            >
                                <View
                                    style={[
                                        styles.iconeRole,
                                        {backgroundColor: role.fond},
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.texteIcone,
                                            {color: role.couleur},
                                        ]}
                                    >
                                        {role.icone}
                                    </Text>
                                </View>

                                <View style={styles.informations}>
                                    <Text style={styles.nomRole}>
                                        {role.nom}
                                    </Text>

                                    <Text style={styles.description}>
                                        {role.description}
                                    </Text>

                                    <Text
                                        style={[
                                            styles.joker,
                                            {color: role.couleur},
                                        ]}
                                    >
                                        Joker : {role.joker}
                                    </Text>
                                </View>

                                {selectionne && (
                                    <Text style={styles.validation}>
                                        ✓
                                    </Text>
                                )}
                            </Pressable>
                        );
                    })}
                </View>

                <BoutonPrincipal
                    libelle={
                        enCours
                            ? 'Démarrage…'
                            : `Commencer avec ${roleChoisi.nom}`
                    }
                    desactive={enCours || !requeteAuthentifiee}
                    onPress={commencerPartie}
                />

                <Text style={styles.avertissement}>
                    Tu ne pourras plus changer de rôle après le démarrage.
                </Text>

                {erreur !== '' && (
                    <Text
                        accessibilityLiveRegion="polite"
                        style={styles.erreur}
                    >
                        {erreur}
                    </Text>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}