export function formaterNombre(valeur: number): string {
    return valeur.toLocaleString('fr-FR');
}

export function formaterNiveau(numero: number): string {
    return String(numero).padStart(2, '0');
}
