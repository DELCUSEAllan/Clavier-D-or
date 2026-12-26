export type RoleJoueur = 'front' | 'back' | 'mobile';

export type ResultatDemarrage =
    | { type: 'demarree'; partieId: number }
    | {
        type: 'existante';
        partieId: number;
        action: 'reprendre' | 'continuer';
    };

export type PartieActuelle = {
    partie: {
        id: number;
        niveau_actuel: number;
        jokers_restants: number;
    };
    theme: string | null;
    action_attendue: 'reprendre' | 'continuer';
};

export type EtatJoker = {
    utilise: boolean;
    premiere_lettre: string | null;
    protection_active: boolean;
    rattrapage_utilise: boolean;
};

export type QuestionPartie = {
    question_posee_id: number;
    ordre: number;
    intitule: string;
    type_question: string;
    propositions: string[];
};

export type ReponseQuestionSuivante =
    | {
        terminee: true;
        message: string;
    }
    | {
        terminee: false;
        theme: string | null;
        role: RoleJoueur;
        niveau_actuel: number;
        numero_question: number;
        score_total: number;
        vies_restantes: number;
        jokers_restants: number;
        joker: EtatJoker;
        question: QuestionPartie;
    };

export type CorrectionReponse = {
    est_correcte: boolean;
    reponse_correcte: string;
    points_gagnes: number;
    niveau_termine: boolean;
    niveau_reussi: boolean | null;
    bonnes_reponses_niveau: number;
    erreurs_niveau: number;
    mention: string | null;
    score_niveau: number;
    meilleur_score_niveau: number | null;
    score_global: number;
    score_total: number;
    vies_restantes: number;
    est_rejeu: boolean;
    trophee_platine_debloque: boolean;

    statut_partie:
        | 'en_cours'
        | 'niveau_reussi'
        | 'perdue'
        | 'rejeu_reussi'
        | 'gagnee';

    rattrapage_autorise?: false;
};

export type RattrapageReponse = {
    message: string;
    est_correcte: false;
    rattrapage_autorise: true;
    question_posee_id: number;
    points_gagnes: number;
    erreurs_niveau: number;
    score_total: number;
    statut_partie: string;
};

export type ResultatJoker = {
    message: string;
    jokers_restants: number;
    premiere_lettre?: string;
    protection_active?: boolean;
    question?: QuestionPartie;
};
