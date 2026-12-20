'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  LogIn,
  Mail,
  ShieldAlert,
  Sparkles,
  TriangleAlert,
  User,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';
import { getAuthErrorMessage } from '@/lib/authErrors';
import { cn } from '@/lib/utils';
import styles from './LoginForm.module.css';

type Mode = 'signin' | 'signup';

interface LoginFormProps {
  /** Validated same-origin path to return to after authentication. */
  redirectTo: string;
  initialMode: Mode;
  /** Optional throwaway demo credentials (public by design, configured via NEXT_PUBLIC_DEMO_*). */
  demoEmail: string;
  demoPassword: string;
}

export function LoginForm({ redirectTo, initialMode, demoEmail, demoPassword }: LoginFormProps) {
  const router = useRouter();
  const { status, configured, signIn, signUp } = useAuth();

  const [mode, setMode] = useState<Mode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<'form' | 'demo' | null>(null);

  const signinTabRef = useRef<HTMLButtonElement>(null);
  const signupTabRef = useRef<HTMLButtonElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const goingToWatch = redirectTo.startsWith('/watch/');
  const demoEnabled = Boolean(demoEmail && demoPassword);

  // Once Firebase confirms the session (fresh sign-in, sign-up, or an existing
  // session on this browser), return the visitor to where they wanted to go.
  useEffect(() => {
    if (status === 'authenticated') {
      router.replace(redirectTo);
    }
  }, [redirectTo, router, status]);

  // Move focus to the error summary so keyboard and screen-reader users hear it.
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  const switchMode = useCallback((next: Mode) => {
    setMode(next);
    setError(null);
  }, []);

  const handleTabKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next: Mode = mode === 'signin' ? 'signup' : 'signin';
    switchMode(next);
    (next === 'signin' ? signinTabRef : signupTabRef).current?.focus();
  };

  const runAuth = async (kind: 'form' | 'demo', action: () => Promise<void>) => {
    if (submitting || !configured) return;
    setError(null);
    setSubmitting(kind);
    try {
      await action();
      // Success: the effect above redirects once the auth status flips.
    } catch (caught) {
      setError(getAuthErrorMessage(caught));
      setSubmitting(null);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('That email address doesn’t look right. Please check it and try again.');
      return;
    }
    if (password.length < 6) {
      setError('Your password needs to be at least 6 characters long.');
      return;
    }

    void runAuth('form', () =>
      mode === 'signup'
        ? signUp(cleanEmail, password, name.trim() || undefined)
        : signIn(cleanEmail, password),
    );
  };

  const handleDemo = () => {
    void runAuth('demo', () => signIn(demoEmail, demoPassword));
  };

  if (status === 'authenticated') {
    return (
      <div className={styles.redirecting} role="status" aria-live="polite">
        <span className={styles.spinner} aria-hidden="true" />
        <p className={styles.redirectTitle}>You’re signed in</p>
        <p className={styles.redirectText}>
          {goingToWatch ? 'Taking you to your movie…' : 'Taking you to the dashboard…'}
        </p>
      </div>
    );
  }

  const busy = submitting !== null;

  return (
    <div className={styles.wrap}>
      <header className={styles.head}>
        <p className={styles.eyebrow}>
          <Sparkles size={14} aria-hidden="true" />
          {goingToWatch ? 'Almost showtime' : 'Welcome to Just Watch'}
        </p>
        <h1 id="login-heading" className={styles.title}>
          {goingToWatch ? 'Sign in to start watching' : mode === 'signup' ? 'Create your account' : 'Welcome back'}
        </h1>
        <p className={styles.subtitle}>
          {goingToWatch
            ? initialMode === 'signup'
              ? 'Create an account and we’ll take you straight to the player.'
              : 'Sign in and we’ll take you straight to the player.'
            : mode === 'signup'
              ? 'It takes a few seconds — just an email and a password.'
              : 'Sign in to start streaming official trailers.'}
        </p>
      </header>

      {!configured ? (
        <div className={styles.notice} role="alert">
          <ShieldAlert size={18} aria-hidden="true" />
          <div>
            <p className={styles.noticeTitle}>Sign-in isn’t configured yet</p>
            <p className={styles.noticeText}>
              Add your Firebase web keys to <code>.env.local</code> and restart the server. You can keep
              browsing the catalogue as a guest in the meantime.
            </p>
          </div>
        </div>
      ) : null}

      <div className={styles.tabs} role="tablist" aria-label="Account access" onKeyDown={handleTabKeys}>
        <button
          type="button"
          role="tab"
          id="tab-signin"
          ref={signinTabRef}
          aria-selected={mode === 'signin'}
          aria-controls="auth-panel"
          tabIndex={mode === 'signin' ? 0 : -1}
          className={cn(styles.tab, mode === 'signin' && styles.tabActive)}
          onClick={() => switchMode('signin')}
        >
          Sign in
        </button>
        <button
          type="button"
          role="tab"
          id="tab-signup"
          ref={signupTabRef}
          aria-selected={mode === 'signup'}
          aria-controls="auth-panel"
          tabIndex={mode === 'signup' ? 0 : -1}
          className={cn(styles.tab, mode === 'signup' && styles.tabActive)}
          onClick={() => switchMode('signup')}
        >
          Create account
        </button>
      </div>

      <form
        id="auth-panel"
        role="tabpanel"
        aria-labelledby={mode === 'signin' ? 'tab-signin' : 'tab-signup'}
        className={styles.form}
        onSubmit={handleSubmit}
        noValidate
      >
        {error ? (
          <div ref={errorRef} className={styles.error} role="alert" tabIndex={-1}>
            <TriangleAlert size={17} aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        {mode === 'signup' ? (
          <div className={styles.field}>
            <label htmlFor="auth-name" className={styles.label}>
              Name <span className={styles.optional}>(optional)</span>
            </label>
            <div className={styles.control}>
              <User size={17} className={styles.controlIcon} aria-hidden="true" />
              <input
                id="auth-name"
                name="name"
                type="text"
                className={styles.input}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                autoComplete="name"
                maxLength={60}
                disabled={busy || !configured}
              />
            </div>
          </div>
        ) : null}

        <div className={styles.field}>
          <label htmlFor="auth-email" className={styles.label}>
            Email
          </label>
          <div className={styles.control}>
            <Mail size={17} className={styles.controlIcon} aria-hidden="true" />
            <input
              id="auth-email"
              name="email"
              type="email"
              className={styles.input}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              disabled={busy || !configured}
            />
          </div>
        </div>

        <div className={styles.field}>
          <div className={styles.labelRow}>
            <label htmlFor="auth-password" className={styles.label}>
              Password
            </label>
            {mode === 'signin' ? <span className={styles.hint}>At least 6 characters</span> : null}
          </div>
          <div className={styles.control}>
            <Lock size={17} className={styles.controlIcon} aria-hidden="true" />
            <input
              id="auth-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              className={cn(styles.input, styles.inputPassword)}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={mode === 'signup' ? 'Create a password (6+ characters)' : 'Enter your password'}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              minLength={6}
              required
              disabled={busy || !configured}
            />
            <button
              type="button"
              className={styles.reveal}
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              disabled={!configured}
            >
              {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <button type="submit" className={styles.submit} disabled={busy || !configured}>
          {submitting === 'form' ? (
            <LoaderCircle size={18} className={styles.spin} aria-hidden="true" />
          ) : mode === 'signup' ? (
            <UserPlus size={18} aria-hidden="true" />
          ) : (
            <LogIn size={18} aria-hidden="true" />
          )}
          {submitting === 'form'
            ? mode === 'signup'
              ? 'Creating account…'
              : 'Signing in…'
            : mode === 'signup'
              ? 'Create account'
              : goingToWatch
                ? 'Sign in & start watching'
                : 'Sign in'}
        </button>
      </form>

      {demoEnabled ? (
        <div className={styles.demo}>
          <div className={styles.demoHead}>
            <span className={styles.demoBadge}>Demo</span>
            <p className={styles.demoTitle}>Just here to look around?</p>
          </div>
          <p className={styles.demoText}>
            Use the shared demo account to try playback instantly. No sign-up needed.
          </p>
          <dl className={styles.demoCreds}>
            <div>
              <dt>Email</dt>
              <dd>{demoEmail}</dd>
            </div>
            <div>
              <dt>Password</dt>
              <dd>{demoPassword}</dd>
            </div>
          </dl>
          <button type="button" className={styles.demoBtn} onClick={handleDemo} disabled={busy || !configured}>
            {submitting === 'demo' ? (
              <LoaderCircle size={17} className={styles.spin} aria-hidden="true" />
            ) : (
              <Sparkles size={17} aria-hidden="true" />
            )}
            {submitting === 'demo' ? 'Signing in…' : 'Sign in with demo account'}
          </button>
        </div>
      ) : null}

      <p className={styles.foot}>
        <Link href="/" className={styles.backLink}>
          <ArrowLeft size={15} aria-hidden="true" />
          Keep browsing as a guest
        </Link>
      </p>
    </div>
  );
}
