import type {ImageSourcePropType} from 'react-native';
import type {RoleJoueur} from '@/models/partie';
import {couleurs} from '@/theme/couleurs';

type Role = {
    id: RoleJoueur;
    nom: string;
    description: string;
    joker: string;
    actionJoker?: string;
    image: ImageSourcePropType;
    couleur: string;
};

export const roles: Record<RoleJoueur, Role> = {
    front: {
        id: 'front',
        nom: 'Front-end',
        description: 'Interfaces, HTML, CSS et JavaScript.',
        joker: 'Changer de question',
        image: require('@/assets/images/roles/front.png'),
        couleur: couleurs.bleu,
    },
    back: {
        id: 'back',
        nom: 'Back-end',
        description: 'API, bases de données et logique métier.',
        joker: 'Obtenir une seconde tentative',
        image: require('@/assets/images/roles/back.png'),
        couleur: couleurs.vert,
    },
    mobile: {
        id: 'mobile',
        nom: 'Mobile',
        description: 'Applications Android, iOS et ergonomie.',
        joker: 'Révéler la première lettre de la réponse',
        actionJoker: 'Obtenir un indice',
        image: require('@/assets/images/roles/mobile.png'),
        couleur: couleurs.or,
    },
};
