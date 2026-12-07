import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { isAuthUser, type AuthUser } from '../../types/auth';

interface AuthContextValue {
  user: AuthUser | null;
  signIn: (user: AuthUser) => void;
  signOut: () => void;
}

const storageKey = 'user';
const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): AuthUser | null {
  const storedUser = localStorage.getItem(storageKey);
  if (!storedUser) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(storedUser);
    if (isAuthUser(parsed)) {
      return parsed;
    }
  } catch {
    // Drop stale or malformed browser-only session data.
  }

  localStorage.removeItem(storageKey);
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(readStoredUser);

  const signIn = useCallback((authenticatedUser: AuthUser) => {
    localStorage.setItem(storageKey, JSON.stringify(authenticatedUser));
    setUser(authenticatedUser);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(storageKey);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, signIn, signOut }), [user, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
