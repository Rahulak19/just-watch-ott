'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';
import { VideoPlayer } from '@/components/watch/VideoPlayer';
import type { DemoVideo } from '@/lib/demoVideos';
import { loginHref } from '@/lib/utils';
import styles from './WatchExperience.module.css';

interface WatchExperienceProps {
  movieId: number;
  title: string;
  backdrop: string | null;
}

/**
 * Full-screen player experience at /watch/[id].
 *  - Guests are bounced to /login?redirect=/watch/[id]; after signing in they
 *    land back here and playback starts immediately.
 *  - Signed-in visitors get the player straight away.
 *  - Back (and browser back) returns to where they came from; Close / Escape
 *    exit to the movie's details page.
 */
export function WatchExperience({ movieId, title, backdrop }: WatchExperienceProps) {
  const router = useRouter();
  const { status } = useAuth();
  const [current, setCurrent] = useState<DemoVideo | null>(null);

  const handleVideoChange = useCallback((video: DemoVideo) => setCurrent(video), []);

  // Auth guard: only authenticated visitors may watch.
  useEffect(() => {
    if (status === 'guest' || status === 'unconfigured') {
      router.replace(loginHref(`/watch/${movieId}`));
    }
  }, [movieId, router, status]);

  const goBack = useCallback(() => {
    if (window.history.length > 1) router.back();
    else router.push(`/movie/${movieId}`);
  }, [movieId, router]);

  const closePlayer = useCallback(() => {
    router.push(`/movie/${movieId}`);
  }, [movieId, router]);

  // Escape closes the player (unless it is being used to leave browser fullscreen).
  useEffect(() => {
    if (status !== 'authenticated') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (document.fullscreenElement) return;
      closePlayer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closePlayer, status]);

  if (status !== 'authenticated') {
    const redirecting = status === 'guest' || status === 'unconfigured';
    return (
      <main id="main" className={styles.gate}>
        <span className={styles.spinner} aria-hidden="true" />
        <p role="status" className={styles.gateText}>
          {redirecting ? 'Redirecting you to sign in…' : 'Checking your session…'}
        </p>
      </main>
    );
  }

  return (
    <main id="main" className={styles.page}>
      {backdrop ? (
        <div className={styles.backdrop} aria-hidden="true">
          <Image src={backdrop} alt="" fill priority sizes="100vw" className={styles.backdropImg} />
          <div className={styles.backdropScrim} />
        </div>
      ) : (
        <div className={styles.backdropPlain} aria-hidden="true" />
      )}

      <div className={styles.shell}>
        <header className={styles.topbar}>
          <button type="button" className={styles.iconBtn} onClick={goBack} aria-label="Go back">
            <ArrowLeft size={20} aria-hidden="true" />
          </button>

          <div className={styles.heading}>
            <p className={styles.eyebrow}>Now playing</p>
            <h1 className={styles.title}>{title}</h1>
          </div>

          <Link
            href={`/movie/${movieId}`}
            className={styles.iconBtn}
            aria-label="Close player and view movie details"
            title="Close (Esc)"
          >
            <X size={20} aria-hidden="true" />
          </Link>
        </header>

        <div className={styles.stageWrap}>
          <VideoPlayer movieTitle={title} onVideoChange={handleVideoChange} />
        </div>

        <footer className={styles.footer}>
          <div className={styles.trailerInfo} aria-live="polite">
            <span className={styles.badge}>Official trailer</span>
            <div className={styles.trailerText}>
              <p className={styles.trailerTitle}>{current ? current.title : 'Loading trailer…'}</p>
              {current ? <p className={styles.studio}>{current.studio} · streaming via YouTube</p> : null}
            </div>
          </div>
          <p className={styles.note}>
            <span className={styles.noteDesktop}>
              Demo playback streams a hand-picked official Hollywood trailer. Press <kbd>Esc</kbd> to close.
            </span>
            <span className={styles.noteMobile}>Demo playback · official Hollywood trailers via YouTube</span>
          </p>
        </footer>
      </div>
    </main>
  );
}
