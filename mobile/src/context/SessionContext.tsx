import type {PropsWithChildren} from 'react';
import {createContext, useCallback, useContext, useRef, useState} from 'react';

import type {ReponseConnexion} from '@/models/authentification';
import type {RequeteAuthentifiee} from '@/services/apiService';
import {creerClientApi} from '@/services/apiService';

type Session = Pick<ReponseConnexion, 'utilisateur' | 'authentification'>;

type ClientApi = ReturnType<typeof creerClientApi>;

type ValeurSession = {
    session: Session | null;
    requeteAuthentifiee: RequeteAuthentifiee | null;
    ouvrirSession: (session: Session) => void;
    fermerSession: () => void;
};

const SessionContext = createContext<ValeurSession | null>(null);

export function SessionProvider({ children }: PropsWithChildren) {
    const [session, setSession] = useState<Session | null>(null);

    const [requeteAuthentifiee, setRequeteAuthentifiee] =
        useState<RequeteAuthentifiee | null>(null);

    const clientApi = useRef<ClientApi | null>(null);

    const fermerSession = useCallback(() => {
        clientApi.current?.desactiver();
        clientApi.current = null;

        setSession(null);
        setRequeteAuthentifiee(null);
    }, []);

    const ouvrirSession = useCallback((nouvelleSession: Session) => {
        clientApi.current?.desactiver();

        const client = creerClientApi(
            nouvelleSession.authentification,

            (nouveauxJetons) => {
                setSession((actuelle) => {
                    if (!actuelle) return null;

                    return {
                        ...actuelle,
                        authentification: nouveauxJetons,
                    };
                });
            },

            fermerSession,
        );

        clientApi.current = client;

        setSession(nouvelleSession);
        setRequeteAuthentifiee(() => client.requeteAuthentifiee);
    }, [fermerSession]);

    return (
        <SessionContext.Provider
            value={{
                session,
                requeteAuthentifiee,
                ouvrirSession,
                fermerSession,
            }}
        >
            {children}
        </SessionContext.Provider>
    );
}

export function useSession() {
    const contexte = useContext(SessionContext);

    if (!contexte) {
        throw new Error('useSession doit être utilisé dans SessionProvider.');
    }

    return contexte;
}