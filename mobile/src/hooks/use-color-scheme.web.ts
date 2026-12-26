import {useEffect, useState} from 'react';
import {useColorScheme as useRNColorScheme} from 'react-native';

// Le premier rendu du navigateur doit correspondre au HTML envoyé par le serveur.
export function useColorScheme() {
    const [estHydrate, setEstHydrate] = useState(false);
    const themeSysteme = useRNColorScheme();

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- Attend le montage côté navigateur.
        setEstHydrate(true);
    }, []);

    return estHydrate ? themeSysteme : 'light';
}
