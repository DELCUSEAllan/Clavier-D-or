import {Platform} from 'react-native';

import type {RequeteAuthentifiee} from '@/services/apiService';

const TYPE_FICHIER_PDF = 'application/pdf';

export async function telechargerRapportMission(
    requeteAuthentifiee: RequeteAuthentifiee,
): Promise<void> {
    const reponse = await requeteAuthentifiee('/bilan/pdf', {
        method: 'GET',
        headers: {
            Accept: TYPE_FICHIER_PDF,
        },
    });

    if (!reponse.ok) {
        throw new Error(
            'Impossible de générer le rapport de mission.',
        );
    }

    const typeContenu = reponse.headers.get('content-type');

    if (!typeContenu?.toLowerCase().includes(TYPE_FICHIER_PDF)) {
        throw new Error(
            'Le fichier reçu n’est pas un PDF valide.',
        );
    }

    const nomFichier = `clavier-dor-rapport-${Date.now()}.pdf`;

    if (Platform.OS === 'web') {
        await telechargerRapportSurNavigateur(
            reponse,
            nomFichier,
        );

        return;
    }

    await enregistrerEtPartagerRapportSurMobile(
        reponse,
        nomFichier,
    );
}

async function telechargerRapportSurNavigateur(
    reponse: Response,
    nomFichier: string,
): Promise<void> {
    const contenuPdf = await reponse.blob();

    if (contenuPdf.size === 0) {
        throw new Error('Le rapport de mission est vide.');
    }

    const adresseFichier = URL.createObjectURL(contenuPdf);

    const lienTelechargement = document.createElement('a');

    lienTelechargement.href = adresseFichier;
    lienTelechargement.download = nomFichier;

    document.body.appendChild(lienTelechargement);

    try {
        lienTelechargement.click();
    } finally {
        lienTelechargement.remove();

        setTimeout(() => {
            URL.revokeObjectURL(adresseFichier);
        }, 10000);
    }
}

async function enregistrerEtPartagerRapportSurMobile(
    reponse: Response,
    nomFichier: string,
): Promise<void> {
    const {File, Paths} = await import('expo-file-system');
    const Sharing = await import('expo-sharing');

    const partageDisponible = await Sharing.isAvailableAsync();

    if (!partageDisponible) {
        throw new Error(
            'Le partage de fichiers est indisponible sur cet appareil.',
        );
    }

    const contenuPdf = new Uint8Array(
        await reponse.arrayBuffer(),
    );

    if (contenuPdf.length === 0) {
        throw new Error('Le rapport de mission est vide.');
    }

    const fichierPdf = new File(
        Paths.cache,
        nomFichier,
    );

    fichierPdf.create();

    await fichierPdf.write(contenuPdf);

    await Sharing.shareAsync(fichierPdf.uri, {
        mimeType: TYPE_FICHIER_PDF,
        dialogTitle: 'Mon rapport de mission',
        UTI: 'com.adobe.pdf',
    });
}