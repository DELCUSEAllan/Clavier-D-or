import {Image, type ImageSourcePropType, Pressable, ScrollView, Text, View, useWindowDimensions} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import BoutonPrincipal from '@/components/commun/BoutonPrincipal';
import ConfirmationRejeu from '@/components/partie/ConfirmationRejeu';
import PanneauSpatial from '@/components/commun/PanneauSpatial';

import {useChoixRoleController} from '@/controllers/useChoixRoleController';

import type {RoleJoueur} from '@/services/partieService';

import {couleurs} from '@/theme/couleurs';

import {styles} from './ChoixRoleView.styles';

type Role = {
    id: RoleJoueur;
    nom: string;
    description: string;
    joker: string;
    image: ImageSourcePropType;
    couleur: string;
};

const roles: Role[] = [
    {
        id: 'front',
        nom: 'Front-end',
        description: 'Interfaces, HTML, CSS et JavaScript.',
        joker: 'Changer de question',
        image: require('@/assets/images/roles/front.png'),
        couleur: couleurs.bleu,
    },
    {
        id: 'back',
        nom: 'Back-end',
        description: 'API, bases de données et logique métier.',
        joker: 'Obtenir une seconde tentative',
        image: require('@/assets/images/roles/back.png'),
        couleur: couleurs.vert,
    },
    {
        id: 'mobile',
        nom: 'Mobile',
        description: 'Applications Android, iOS et ergonomie.',
        joker: 'Révéler la première lettre de la réponse',
        image: require('@/assets/images/roles/mobile.png'),
        couleur: couleurs.or,
    },
];

export default function ChoixRoleView() {
    const {width} = useWindowDimensions();

    const tailleImage = Math.min(100, Math.max(56, width * 0.18));

    const {
        roleChoisi,
        enCours,
        erreur,
        estRejeu,
        numeroNiveau,
        partieAConfirmer,
        demarrageAutorise,
        selectionnerRole,
        retourner,
        commencerPartie,
        annulerRejeu,
        confirmerRejeu,
    } = useChoixRoleController();

    const roleSelectionne = roles.find(
        (role) => role.id === roleChoisi,
    );

    return (
        <SafeAreaView
            style={styles.ecran}
            edges={['top', 'left', 'right', 'bottom']}
        >
            <ScrollView
                contentContainerStyle={styles.contenu}
                showsVerticalScrollIndicator={false}
            >
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Retour"
                    disabled={enCours}
                    onPress={retourner}
                    style={({pressed}) => [
                        styles.retour,
                        pressed && styles.appuye,
                    ]}
                >
                    <Text style={styles.fleche}>‹</Text>

                    <Text style={styles.texteRetour}>
                        Retour
                    </Text>
                </Pressable>

                <Text style={styles.surtitre}>
                    {estRejeu
                        ? `REJEU · NIVEAU ${numeroNiveau}`
                        : 'PRÉPARATION DE LA MISSION'}
                </Text>

                <Text
                    accessibilityRole="header"
                    style={styles.titre}
                >
                    Choisis ton rôle
                </Text>

                <Text style={styles.sousTitre}>
                    Ton rôle détermine le joker disponible
                    pendant la partie.
                </Text>

                <View
                    accessibilityRole="radiogroup"
                    accessibilityLabel="Choix du rôle"
                    style={styles.listeRoles}
                >
                    {roles.map((role) => {
                        const selectionne =
                            roleChoisi === role.id;

                        return (
                            <Pressable
                                key={role.id}
                                accessibilityRole="radio"
                                accessibilityLabel={
                                    `${role.nom}. ${role.description} ` +
                                    `Joker : ${role.joker}.`
                                }
                                accessibilityState={{
                                    checked: selectionne,
                                    disabled: enCours,
                                }}
                                disabled={enCours}
                                onPress={() =>
                                    selectionnerRole(role.id)
                                }
                                style={({pressed}) => [
                                    pressed && styles.appuye,
                                ]}
                            >
                                <PanneauSpatial
                                    couleurAccent={
                                        selectionne
                                            ? role.couleur
                                            : couleurs.bordurePanneau
                                    }
                                    principal={selectionne}
                                    style={styles.carteRole}
                                >
                                    <View style={styles.ligneRole}>
                                        <Image
                                            source={role.image}
                                            resizeMode="contain"
                                            accessible={false}
                                            style={[
                                                styles.imageRole,
                                                {
                                                    width: tailleImage,
                                                    height: tailleImage,
                                                },
                                            ]}
                                        />

                                        <View
                                            style={styles.informations}
                                        >
                                            <View
                                                style={styles.enteteRole}
                                            >
                                                <Text
                                                    style={[
                                                        styles.nomRole,
                                                        selectionne && {
                                                            color: role.couleur,
                                                        },
                                                    ]}
                                                >
                                                    {role.nom}
                                                </Text>

                                                <View
                                                    style={[
                                                        styles.indicateur,
                                                        selectionne && {
                                                            borderColor:
                                                            role.couleur,
                                                        },
                                                    ]}
                                                >
                                                    {selectionne && (
                                                        <View
                                                            style={[
                                                                styles.point,
                                                                {
                                                                    backgroundColor:
                                                                    role.couleur,
                                                                },
                                                            ]}
                                                        />
                                                    )}
                                                </View>
                                            </View>

                                            <Text
                                                style={styles.description}
                                            >
                                                {role.description}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.zoneJoker}>
                                        <Text
                                            style={[
                                                styles.libelleJoker,
                                                {color: role.couleur},
                                            ]}
                                        >
                                            JOKER
                                        </Text>

                                        <Text
                                            style={styles.texteJoker}
                                        >
                                            {role.joker}
                                        </Text>
                                    </View>
                                </PanneauSpatial>
                            </Pressable>
                        );
                    })}
                </View>

                <BoutonPrincipal
                    libelle={
                        enCours
                            ? 'Démarrage…'
                            : `Commencer avec ${roleSelectionne?.nom ?? ''}`
                    }
                    desactive={!demarrageAutorise}
                    chargement={enCours}
                    onPress={() => void commencerPartie()}
                />

                <Text style={styles.avertissement}>
                    Tu ne pourras plus changer de rôle
                    après le démarrage.
                </Text>

                {erreur !== '' && (
                    <Text
                        accessibilityRole="alert"
                        accessibilityLiveRegion="polite"
                        style={styles.erreur}
                    >
                        {erreur}
                    </Text>
                )}
            </ScrollView>

            {partieAConfirmer && numeroNiveau !== undefined && (
                <ConfirmationRejeu
                    active={partieAConfirmer}
                    niveauCible={numeroNiveau}
                    onAnnuler={annulerRejeu}
                    onConfirmer={confirmerRejeu}
                />
            )}
        </SafeAreaView>
    );
}