export { default } from '@/view/AccueilView';
import type { Metadata } from 'expo-router/server';

export function generateMetadata(): Metadata {
    return {
        title: "Clavier d'OR",
        description: 'Teste tes connaissances en informatique avec Le Clavier d’Or. Réponds aux questions, progresse de niveau en niveau et bats ton meilleur score.',
    };
}