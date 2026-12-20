import {useRef, type ComponentRef} from 'react';

import {ActivityIndicator, Pressable, ScrollView, Text, View,} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import BoutonPrincipal from '@/components/BoutonPrincipal';
import CarteHistorique from '@/components/CarteHistorique';

import {useHistoriqueController,} from '@/controller/useHistoriqueController';

import {couleurs} from '@/theme/couleurs';
import {styles} from './HistoriqueView.styles';

export default function HistoriqueView() {
    const {
        parties,
        pagination,
        chargement,
        erreur,
        afficherPageSuivante,
        afficherPagePrecedente,
        reessayerChargementHistorique,
        retournerAuProfil,
    } = useHistoriqueController();

    const listeHistorique = useRef<ComponentRef<typeof ScrollView>>(null);

    function remonterEnHautDePage() {
        listeHistorique.current?.scrollTo({
            y: 0,
            animated: false,
        });
    }

    function passerPageSuivante() {
        afficherPageSuivante();
        remonterEnHautDePage();
    }

    function passerPagePrecedente() {
        afficherPagePrecedente();
        remonterEnHautDePage();
    }

    const historiqueVide =
        !chargement && !erreur && parties.length === 0;

    const afficherHistorique =
        !chargement && !erreur && parties.length > 0;

    const premierePage =
        !pagination || pagination.page_actuelle <= 1;

    const dernierePage =
        !pagination ||
        pagination.page_actuelle >= pagination.derniere_page;

    return (
        <SafeAreaView style={styles.ecran}>
            <ScrollView
                ref={listeHistorique}
                contentContainerStyle={styles.contenu}
                showsVerticalScrollIndicator={false}
            >
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Retour au profil"
                    onPress={retournerAuProfil}
                    style={({pressed}) => [
                        styles.boutonRetour,
                        pressed && styles.boutonPresse,
                    ]}
                >
                    <Text style={styles.flecheRetour}>‹</Text>
                </Pressable>

                <Text
                    accessibilityRole="header"
                    style={styles.titre}
                >
                    Journal de bord
                </Text>

                <Text style={styles.sousTitre}>
                    Retrouve toutes tes parties terminées et tes rejeux.
                </Text>

                {chargement && (
                    <View style={styles.chargement}>
                        <ActivityIndicator
                            size="large"
                            color={couleurs.or}
                            accessibilityLabel="Chargement du journal de bord"
                        />
                    </View>
                )}

                {!chargement && erreur !== '' && (
                    <View>
                        <Text
                            accessibilityRole="alert"
                            style={styles.erreur}
                        >
                            {erreur}
                        </Text>

                        <BoutonPrincipal
                            libelle="Réessayer"
                            onPress={reessayerChargementHistorique}
                        />
                    </View>
                )}

                {historiqueVide && (
                    <View style={styles.carteVide}>
                        <Text style={styles.titreVide}>
                            Aucune mission enregistrée
                        </Text>

                        <Text style={styles.descriptionVide}>
                            Termine ta première partie pour retrouver
                            tes résultats dans ton journal de bord.
                        </Text>
                    </View>
                )}

                {afficherHistorique && (
                    <View style={styles.liste}>
                        {parties.map((partie) => (
                            <CarteHistorique
                                key={partie.partie_id}
                                partie={partie}
                            />
                        ))}
                    </View>
                )}

                {afficherHistorique &&
                    pagination &&
                    pagination.derniere_page > 1 && (
                        <View style={styles.pagination}>
                            <Text style={styles.numeroPage}>
                                Page {pagination.page_actuelle}
                                {' / '}
                                {pagination.derniere_page}
                            </Text>

                            <View style={styles.boutonsPagination}>
                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityState={{
                                        disabled: premierePage,
                                    }}
                                    disabled={premierePage}
                                    onPress={passerPagePrecedente}
                                    style={({pressed}) => [
                                        styles.boutonPagination,
                                        premierePage &&
                                        styles.boutonDesactive,
                                        pressed && styles.boutonPresse,
                                    ]}
                                >
                                    <Text style={styles.textePagination}>
                                        ‹ Précédent
                                    </Text>
                                </Pressable>

                                <Pressable
                                    accessibilityRole="button"
                                    accessibilityState={{
                                        disabled: dernierePage,
                                    }}
                                    disabled={dernierePage}
                                    onPress={passerPageSuivante}
                                    style={({pressed}) => [
                                        styles.boutonPagination,
                                        dernierePage &&
                                        styles.boutonDesactive,
                                        pressed && styles.boutonPresse,
                                    ]}
                                >
                                    <Text style={styles.textePagination}>
                                        Suivant ›
                                    </Text>
                                </Pressable>
                            </View>
                        </View>
                    )}
            </ScrollView>
        </SafeAreaView>
    );
}