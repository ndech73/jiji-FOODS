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
import { apiRequest, setAccessToken } from '../../services/api';
import { refreshSession, revokeSession } from '../../features/auth/auth.service';
import { supabase } from '../../features/auth/supabase';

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
        if (active) {
          setSessionError(
            error instanceof Error ? error.message : 'Unable to restore your session.',
          );
        }
      })
      .finally(() => {
        if (active) setIsReady(true);
      });

    // Keeps the token fresh, and notices sign-outs in other tabs
    const listener = supabase?.auth.onAuthStateChange((event, session) => {
      if (event === 'TOKEN_REFRESHED' && session) {
        setAccessToken(session.access_token);
      }
      if (event === 'SIGNED_OUT') {
        setAccessToken(null);
        setUser(null);
      }
    });

    return () => {
      active = false;
      listener?.data.subscription.unsubscribe();
    };
  }, []);

  // A seller's store name lives in our own database, so load it once the seller is signed in
  const vendorId =
    user?.role === 'VENDOR' && user.shop_name === undefined ? user.id : null;

  useEffect(() => {
    if (!vendorId) return;
    let active = true;

    apiRequest<{ shop_name: string }>('/api/vendor/profile')
      .then((result) => {
        if (!active) return;
        setUser((current) =>
          current && current.id === vendorId
            ? { ...current, shop_name: result.shop_name }
            : current,
        );
      })
      .catch(() => {
        // The sidebar keeps showing "Your kitchen" if the name cannot be loaded
      });

    return () => {
      active = false;
    };
  }, [vendorId]);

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
          ? `Sign out had a problem: ${error.message}`
          : 'Sign out had a problem.',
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