'use client';

import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { Movie } from '@/types/tmdb';
import { ContentRow } from './ContentRow';
import { RowSkeleton } from './RowSkeleton';
import styles from './LazyRow.module.css';

interface LazyRowProps {
  rowKey: string;
  title: string;
  variant?: 'poster' | 'backdrop';
  exploreHref?: string;
}

type FetchState = { status: 'idle' | 'done' | 'error'; movies: Movie[] };

/**
 * Below-the-fold content row.
 * Nothing is requested until the placeholder approaches the viewport, then the
 * data is loaded from /api/rows?key=… and rendered with the shared ContentRow.
 */
export function LazyRow({ rowKey, title, variant = 'poster', exploreHref }: LazyRowProps) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<FetchState>({ status: 'idle', movies: [] });

  useEffect(() => {
    const node = anchorRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      queueMicrotask(() => setVisible(true));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '500px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const controller = new AbortController();

    fetch(`/api/rows?key=${encodeURIComponent(rowKey)}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Row request failed (${response.status})`);
        const data = (await response.json()) as { movies?: Movie[] };
        setState({ status: 'done', movies: Array.isArray(data.movies) ? data.movies : [] });
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setState({ status: 'error', movies: [] });
      });

    return () => controller.abort();
  }, [visible, rowKey, attempt]);

  if (state.status === 'done') {
    if (state.movies.length === 0) return null;
    return <ContentRow title={title} movies={state.movies} variant={variant} exploreHref={exploreHref} />;
  }

  if (state.status === 'error') {
    return (
      <section className={styles.errorRow} aria-label={`${title} could not be loaded`}>
        <h2 className={styles.errorTitle}>{title}</h2>
        <p className={styles.errorText}>We couldn&apos;t load this collection right now.</p>
        <button
          type="button"
          className={styles.retry}
          onClick={() => {
            setState({ status: 'idle', movies: [] });
            setAttempt((value) => value + 1);
          }}
        >
          <RotateCcw size={15} aria-hidden="true" />
          Try again
        </button>
      </section>
    );
  }

  return (
    <div ref={anchorRef}>
      <RowSkeleton title={title} variant={variant} />
    </div>
  );
}
