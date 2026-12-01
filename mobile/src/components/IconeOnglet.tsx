import Ionicons from '@expo/vector-icons/Ionicons';

const icones = {
    accueil: ['home-outline', 'home'],
    progression: ['stats-chart-outline', 'stats-chart'],
    profil: ['person-outline', 'person'],
} as const;

export type IconeOngletProps = {
    nom: keyof typeof icones;
    taille: number;
    couleur: string;
    actif: boolean;
};

export default function IconeOnglet({
                                        nom,
                                        taille,
                                        couleur,
                                        actif,
                                    }: IconeOngletProps) {
    return (
        <Ionicons
            name={icones[nom][actif ? 1 : 0]}
            size={taille}
            color={couleur}
        />
    );
}