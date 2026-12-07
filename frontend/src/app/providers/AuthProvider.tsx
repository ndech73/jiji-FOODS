import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AuthResponse, AuthUser } from '../../types/auth';
import { ApiRequestError, setAccessToken } from '../../services/api';
import { refreshSession, revokeSession } from '../../features/auth/auth.service';

interface AuthContextValue {
  user: AuthUser | null;
  isReady: boolean;
  sessionError: string;
  signIn: (session: AuthResponse) => void;
  updateUser: (user: AuthUser) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [sessionError, setSessionError] = useState('');

  useEffect(() => {
    let active = true;
    refreshSession()
      .then((session) => {
        if (active && session) {
          setAccessToken(session.accessToken);
          setUser(session.user);
        }
      })
      .catch((error: unknown) => {
        setAccessToken(null);
        if (active && !(error instanceof ApiRequestError && error.status === 401)) {
          setSessionError(
            error instanceof Error
              ? `Unable to restore your session: ${error.message}`
              : 'Unable to restore your session.',
          );
        }
      })
      .finally(() => {
        if (active) setIsReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback((session: AuthResponse) => {
    setAccessToken(session.accessToken);
    setUser(session.user);
    setSessionError('');
    setIsReady(true);
  }, []);

  const updateUser = useCallback((updatedUser: AuthUser) => {
    setUser(updatedUser);
  }, []);

  const signOut = useCallback(async () => {
    setAccessToken(null);
    setUser(null);
    setSessionError('');
    try {
      await revokeSession();
    } catch (error: unknown) {
      setSessionError(
        error instanceof Error
          ? `You were signed out, but the server could not revoke the session: ${error.message}`
          : 'You were signed out, but the server could not revoke the session.',
      );
    }
  }, []);

  const value = useMemo(
    () => ({ user, isReady, sessionError, signIn, updateUser, signOut }),
    [user, isReady, sessionError, signIn, updateUser, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
