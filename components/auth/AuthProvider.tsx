'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Auth, User } from 'firebase/auth';

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export type AuthStatus = 'loading' | 'authenticated' | 'guest' | 'unconfigured';

interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  configured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  signOutUser: () => Promise<void>;
}

/**
 * Firebase web config. These values are public by design (they ship in every
 * Firebase web app bundle); access is controlled by Firebase security rules
 * and the Authorized domains list. Configure them in .env.local.
 */
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId,
);

/** Lightweight profile cache so a refresh paints the right navbar instantly. */
const HINT_KEY = 'justwatch:session-hint';

type AuthModule = typeof import('firebase/auth');
interface AuthBundle {
  auth: Auth;
  mod: AuthModule;
}

let bundlePromise: Promise<AuthBundle> | null = null;

/** Firebase is loaded on demand so it never weighs down the first dashboard paint. */
function loadAuthBundle(): Promise<AuthBundle> {
  if (!bundlePromise) {
    bundlePromise = (async () => {
      const [appMod, authMod] = await Promise.all([import('firebase/app'), import('firebase/auth')]);
      const app = appMod.getApps().length > 0 ? appMod.getApp() : appMod.initializeApp(firebaseConfig);
      return { auth: authMod.getAuth(app), mod: authMod };
    })().catch((error: unknown) => {
      bundlePromise = null;
      throw error;
    });
  }
  return bundlePromise;
}

function toAuthUser(user: User | null): AuthUser | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email ?? null,
    displayName: user.displayName ?? null,
  };
}

function readHint(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(HINT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const candidate = parsed as Partial<AuthUser>;
    if (typeof candidate.uid !== 'string' || !candidate.uid) return null;
    return {
      uid: candidate.uid,
      email: typeof candidate.email === 'string' ? candidate.email : null,
      displayName: typeof candidate.displayName === 'string' ? candidate.displayName : null,
    };
  } catch {
    return null;
  }
}

function writeHint(user: AuthUser | null): void {
  try {
    if (user) window.localStorage.setItem(HINT_KEY, JSON.stringify(user));
    else window.localStorage.removeItem(HINT_KEY);
  } catch {
    // Private mode / blocked storage: the Firebase session still persists on its own.
  }
}

export class AuthNotConfiguredError extends Error {
  constructor() {
    super('Sign-in is not configured. Add your Firebase keys to .env.local and restart the server.');
    this.name = 'AuthNotConfiguredError';
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>(isFirebaseConfigured ? 'loading' : 'unconfigured');

  useEffect(() => {
    if (!isFirebaseConfigured) return;

    let active = true;
    let unsubscribe: (() => void) | undefined;

    // Restore the cached profile in a microtask so the first client paint matches the server HTML.
    queueMicrotask(() => {
      if (!active) return;
      const hint = readHint();
      if (hint) {
        setUser(hint);
        setStatus('authenticated');
      }
    });

    loadAuthBundle()
      .then(({ auth, mod }) => {
        if (!active) return;
        // Keep the session across refreshes and browser restarts.
        mod.setPersistence(auth, mod.browserLocalPersistence).catch(() => undefined);
        unsubscribe = mod.onAuthStateChanged(
          auth,
          (firebaseUser) => {
            if (!active) return;
            const nextUser = toAuthUser(firebaseUser);
            setUser(nextUser);
            setStatus(nextUser ? 'authenticated' : 'guest');
            writeHint(nextUser);
          },
          () => {
            if (!active) return;
            setUser(null);
            setStatus('guest');
            writeHint(null);
          },
        );
      })
      .catch(() => {
        if (!active) return;
        // The Firebase SDK could not be loaded (offline, blocked chunk…). Fall back to guest mode.
        setUser(null);
        setStatus('guest');
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!isFirebaseConfigured) throw new AuthNotConfiguredError();
    const { auth, mod } = await loadAuthBundle();
    await mod.setPersistence(auth, mod.browserLocalPersistence);
    const credential = await mod.signInWithEmailAndPassword(auth, email.trim(), password);
    const nextUser = toAuthUser(credential.user);
    if (nextUser) {
      setUser(nextUser);
      setStatus('authenticated');
      writeHint(nextUser);
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName?: string) => {
    if (!isFirebaseConfigured) throw new AuthNotConfiguredError();
    const { auth, mod } = await loadAuthBundle();
    await mod.setPersistence(auth, mod.browserLocalPersistence);
    const credential = await mod.createUserWithEmailAndPassword(auth, email.trim(), password);
    const name = displayName?.trim();
    if (name && credential.user) {
      await mod.updateProfile(credential.user, { displayName: name }).catch(() => undefined);
    }
    const nextUser = toAuthUser(credential.user);
    if (nextUser) {
      const withName = name ? { ...nextUser, displayName: name } : nextUser;
      setUser(withName);
      setStatus('authenticated');
      writeHint(withName);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    if (!isFirebaseConfigured) return;
    const { auth, mod } = await loadAuthBundle();
    await mod.signOut(auth);
    setUser(null);
    setStatus('guest');
    writeHint(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, configured: isFirebaseConfigured, signIn, signUp, signOutUser }),
    [user, status, signIn, signUp, signOutUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>.');
  return context;
}
