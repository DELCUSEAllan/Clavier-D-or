import type { IconeOngletProps } from './IconeOnglet';

const traces = {
    accueil: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3Z',
    progression: 'M5 20v-6m7 6V4m7 16V9',
    profil: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 8 0 0 1 16 0Z',
};

export default function IconeOnglet({
                                        nom,
                                        taille,
                                        couleur,
                                        actif,
                                    }: IconeOngletProps) {
    return (
        <svg
            width={taille}
            height={taille}
            viewBox="0 0 24 24"
            fill="none"
            stroke={couleur}
            strokeWidth={actif ? 2.5 : 2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
        >
            <path d={traces[nom]} />
        </svg>
    );
}