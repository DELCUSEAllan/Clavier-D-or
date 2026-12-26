import type {RoleJoueur} from '@/models/partie';

export type StatistiquesJoueur = {
    score_global: number;
    nombre_parties: number;
    victoires: number;
    defaites: number;
    meilleur_score_partie: number;
    niveau_maximal_atteint: number;
};

export type PartieHistorique = {
    partie_id: number;
    role: RoleJoueur;
    niveau_atteint: number;
    theme: string | null;
    score_total: number;
    questions_correctes: number;
    statut: 'gagnee' | 'perdue' | 'abandonnee' | 'rejeu_reussi';
    est_rejeu: boolean;
    date_debut: string;
    date_fin: string | null;
};

export type PaginationHistorique = {
    page_actuelle: number;
    derniere_page: number;
    par_page: number;
    total: number;
};

export type ReponseHistorique = {
    statistiques: StatistiquesJoueur;
    historique: PartieHistorique[];
    pagination: PaginationHistorique;
};