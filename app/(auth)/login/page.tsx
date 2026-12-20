import type { Metadata } from 'next';
import Image from 'next/image';
import { Clapperboard, Play, ShieldCheck } from 'lucide-react';
import { LoginForm } from '@/components/auth/LoginForm';
import { Logo } from '@/components/layout/Logo';
import { backdropUrl } from '@/lib/images';
import { getRowMovies } from '@/lib/tmdb';
import { sanitizeRedirect, truncate } from '@/lib/utils';
import type { Movie } from '@/types/tmdb';
import styles from './login.module.css';

export const metadata: Metadata = {
  title: 'Sign in',
  description:
    'Sign in to your Just Watch account to start streaming official Hollywood trailers, or create a free account in seconds.',
  alternates: { canonical: '/login' },
};

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string | string[]; mode?: string | string[] }>;
}

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

/** Pick a deterministic spotlight title for the editorial side panel. */
function pickSpotlight(movies: Movie[]): Movie | null {
  const pool = movies.filter((movie) => movie.backdropPath && movie.overview.length > 60);
  if (pool.length === 0) return null;
  const day = Math.floor(Date.now() / 86_400_000);
  return pool[day % pool.length];
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectTo = sanitizeRedirect(first(params.redirect), '/');
  const initialMode = first(params.mode) === 'signup' ? 'signup' : 'signin';
  const demoEmail = process.env.NEXT_PUBLIC_DEMO_EMAIL ?? '';
  const demoPassword = process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? '';

  // Best-effort spotlight backdrop; login must still render if TMDB is unavailable.
  let spotlight: Movie | null = null;
  try {
    spotlight = pickSpotlight(await getRowMovies('trending'));
  } catch {
    spotlight = null;
  }
  const backdrop = spotlight ? backdropUrl(spotlight.backdropPath, 'w1280') : null;

  return (
    <main id="main" className={styles.page}>
      <div className={styles.backdrop} aria-hidden="true">
        {backdrop ? (
          <Image
            src={backdrop}
            alt=""
            fill
            priority
            sizes="(min-width: 960px) 62vw, 100vw"
            className={styles.backdropImg}
          />
        ) : null}
        <div className={styles.backdropScrim} />
      </div>

      <div className={styles.grid}>
        <section className={styles.showcase} aria-label="About Just Watch">
          <Logo className={styles.logo} />

          <div className={styles.pitch}>
            <p className={styles.kicker}>
              <Clapperboard size={15} aria-hidden="true" />
              Tonight’s spotlight
            </p>
            {spotlight ? (
              <>
                <h2 className={styles.movieTitle}>{spotlight.title}</h2>
                <p className={styles.movieMeta}>
                  {[spotlight.year, spotlight.rating > 0 ? `${spotlight.rating.toFixed(1)} rating` : null]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <p className={styles.movieOverview}>{truncate(spotlight.overview, 210)}</p>
              </>
            ) : (
              <p className={styles.movieOverview}>
                Thousands of movies, one cinematic place. Browse what’s trending tonight.
              </p>
            )}

            <ul className={styles.perks}>
              <li>
                <span className={styles.perkIcon} aria-hidden="true">
                  <Play size={15} fill="currentColor" strokeWidth={0} />
                </span>
                Press Play on any title to stream an official Hollywood trailer
              </li>
              <li>
                <span className={styles.perkIcon} aria-hidden="true">
                  <ShieldCheck size={15} />
                </span>
                One account, and your session stays signed in across refreshes
              </li>
            </ul>
          </div>

          <p className={styles.footnote}>Just Watch is a portfolio demo · Trailers stream from YouTube</p>
        </section>

        <section className={styles.panel} aria-label="Account access">
          <div className={styles.card}>
            <LoginForm
              redirectTo={redirectTo}
              initialMode={initialMode}
              demoEmail={demoEmail}
              demoPassword={demoPassword}
            />
          </div>
          <p className={styles.mobileNote}>Just Watch is a portfolio demo · Trailers stream from YouTube</p>
        </section>
      </div>
    </main>
  );
}
