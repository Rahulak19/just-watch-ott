'use client';

import { useRouter } from 'next/navigation';
import { Clapperboard, RotateCcw, WifiOff } from 'lucide-react';
import styles from './CatalogError.module.css';

type Variant = 'config' | 'request' | 'empty';

const COPY: Record<Variant, { title: string; body: string; code?: string }> = {
  config: {
    title: 'Connect a movie catalogue',
    body: 'Just Watch reads its catalogue from TMDB. Add your TMDB credentials to .env.local, then restart the dev server.',
    code: 'TMDB_ACCESS_TOKEN=your_tmdb_v4_read_access_token',
  },
  request: {
    title: 'The catalogue is taking a break',
    body: 'We couldn’t reach TMDB just now. Check your connection and try again in a moment.',
  },
  empty: {
    title: 'Nothing to watch yet',
    body: 'TMDB answered but returned no titles. Try refreshing in a little while.',
  },
};

/** Friendly, actionable error used when TMDB is unconfigured, unreachable or empty. */
export function CatalogError({ variant }: { variant: Variant }) {
  const router = useRouter();
  const copy = COPY[variant];

  return (
    <div className={styles.wrap} role="alert">
      <span className={styles.icon} aria-hidden="true">
        {variant === 'request' ? <WifiOff size={28} /> : <Clapperboard size={28} />}
      </span>
      <h1 className={styles.title}>{copy.title}</h1>
      <p className={styles.body}>{copy.body}</p>
      {copy.code ? <code className={styles.code}>{copy.code}</code> : null}
      <button type="button" className={styles.retry} onClick={() => router.refresh()}>
        <RotateCcw size={16} aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}
