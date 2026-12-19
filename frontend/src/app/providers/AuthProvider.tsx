import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { AuthResponse, AuthUser } from '../../types/auth';
import { ApiRequestError, apiRequest, setAccessToken } from '../../services/api';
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

// The store name is kept in this browser too, so it is still there the moment
// the page reloads. The server stays the boss: its answer always replaces this copy.
const SHOP_NAME_KEY = 'jiji.shopName.';

function readSavedShopName(userId: string): string | undefined {
  try {
    return window.localStorage.getItem(SHOP_NAME_KEY + userId) ?? undefined;
  } catch {
    // Some browsers block storage. That is fine, we just load the name from the server.
    return undefined;
  }
}

function saveShopName(userId: string, shopName: string) {
  try {
    window.localStorage.setItem(SHOP_NAME_KEY + userId, shopName);
  } catch {
    // Storage blocked or full. Nothing to do.
  }
}

function forgetShopNames() {
  try {
    const keys: string[] = [];
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (key?.startsWith(SHOP_NAME_KEY)) keys.push(key);
    }
    keys.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Storage blocked. Nothing to clear.
  }
}

// Puts the saved store name onto a seller straight away
function withSavedShopName(user: AuthUser): AuthUser {
  if (user.role !== 'VENDOR' || user.shop_name !== undefined) return user;
  const shopName = readSavedShopName(user.id);
  return shopName === undefined ? user : { ...user, shop_name: shopName };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [sessionError, setSessionError] = useState('');
  // True once the seller saves a new name here, so a slow server answer cannot undo it
  const savedHere = useRef(false);

  useEffect(() => {
    let active = true;

    refreshSession()
      .then((session) => {
        if (active && session) {
          setAccessToken(session.accessToken);
          setUser(withSavedShopName(session.user));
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
        forgetShopNames();
      }
    });

    return () => {
      active = false;
      listener?.data.subscription.unsubscribe();
    };
  }, []);

  // A seller's store name lives in our own database, so ask for it every time a
  // seller signs in or the page reloads. It only runs again for a different seller.
  const vendorId = user?.role === 'VENDOR' ? user.id : null;

  useEffect(() => {
    if (!vendorId) return;
    let active = true;
    let retryTimer: number | undefined;

    const load = (attempt: number) => {
      apiRequest<{ shop_name: string }>('/api/vendor/profile')
        .then((result) => {
          if (!active || savedHere.current) return;
          saveShopName(vendorId, result.shop_name);
          setUser((current) =>
            current && current.id === vendorId
              ? { ...current, shop_name: result.shop_name }
              : current,
          );
        })
        .catch((error: unknown) => {
          if (!active) return;
          // Open the browser console (F12) to see why the name could not load
          console.error('Could not load the store name', error);
          // A slow server or a bad connection usually fixes itself, so try again a few times
          const notAllowed = error instanceof ApiRequestError && error.status === 403;
          if (attempt < 4 && !notAllowed) {
            retryTimer = window.setTimeout(() => load(attempt + 1), attempt * 2000);
          }
        });
    };

    load(1);

    return () => {
      active = false;
      window.clearTimeout(retryTimer);
    };
  }, [vendorId]);

  const signIn = useCallback((session: AuthResponse) => {
    savedHere.current = false;
    setAccessToken(session.accessToken);
    setUser(withSavedShopName(session.user));
    setSessionError('');
    setIsReady(true);
  }, []);

  const updateUser = useCallback((updatedUser: AuthUser) => {
    if (updatedUser.role === 'VENDOR' && updatedUser.shop_name !== undefined) {
      savedHere.current = true;
      saveShopName(updatedUser.id, updatedUser.shop_name);
    }
    setUser(updatedUser);
  }, []);

  const signOut = useCallback(async () => {
    setAccessToken(null);
    setUser(null);
    setSessionError('');
    forgetShopNames();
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