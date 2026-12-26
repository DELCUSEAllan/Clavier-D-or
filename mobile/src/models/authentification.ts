export type DemandeConnexion = {
    email: string;
    mot_de_passe: string;
};

export type Utilisateur = {
    id: number;
    pseudo: string;
    email: string;
    email_verifie_le: string | null;
    meilleur_score: number;
    est_admin: boolean;
    created_at: string;
    updated_at: string;
};

export type JetonsAuthentification = {
    type: 'Bearer';
    jeton_acces: string;
    jeton_actualisation: string;
    expiration_acces: string;
    expiration_actualisation: string;
};

export type ReponseConnexion = {
    message: string;
    utilisateur: Utilisateur;
    authentification: JetonsAuthentification;
};

export type DemandeInscription = {
    pseudo: string;
    email: string;
    mot_de_passe: string;
    mot_de_passe_confirmation: string;
};
