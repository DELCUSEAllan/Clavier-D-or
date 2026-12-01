import type {PropsWithChildren} from 'react';
import {createContext, useContext, useState} from 'react';

import type {ReponseConnexion} from '@/models/authentification';

type Session = Pick<ReponseConnexion, 'utilisateur' | 'authentification'>;

type ValeurSession = {
    session: Session | null;
    ouvrirSession: (session: Session) => void;
    fermerSession: () => void;
};

const SessionContext = createContext<ValeurSession | null>(null);

export function SessionProvider({ children }: PropsWithChildren) {
    const [session, setSession] = useState<Session | null>(null);

    return (
        <SessionContext.Provider value={{session, ouvrirSession: setSession, fermerSession: () => setSession(null),}}>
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
