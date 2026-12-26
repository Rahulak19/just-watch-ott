'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Film, Info, Play, Star } from 'lucide-react';
import { useAuthGate } from '@/hooks/useAuthGate';
import { backdropUrl, posterUrl } from '@/lib/images';
import { cn, formatRating } from '@/lib/utils';
import type { Movie } from '@/types/tmdb';
import styles from './MovieCard.module.css';

interface MovieCardProps {
  movie: Movie;
  variant?: 'poster' | 'backdrop';
  /** Set true for cards that are visible on initial load (improves LCP). */
  priority?: boolean;
}

/**
 * Poster / backdrop card.
 *  - Clicking the artwork is a "Play" intent → auth-gated.
 *  - The ⓘ button (or the title on pointer devices) opens the details page, which is public.
 */
export function MovieCard({ movie, variant = 'poster', priority = false }: MovieCardProps) {
  const { requestPlay } = useAuthGate();
  const art =
    variant === 'poster'
      ? posterUrl(movie.posterPath, 'w500')
      : (backdropUrl(movie.backdropPath, 'w780') ?? posterUrl(movie.posterPath, 'w500'));
  const rating = formatRating(movie.rating);
  const sizes = variant === 'poster' ? '(max-width: 640px) 32vw, 204px' : '(max-width: 640px) 64vw, 420px';
  const showYear = Boolean(movie.year);
  const showRating = rating !== 'NR';

  return (
    <article className={cn(styles.card, variant === 'poster' ? styles.poster : styles.backdrop)}>
      <div className={styles.art}>
        <button
          type="button"
          className={styles.playHit}
          onClick={() => requestPlay(movie.id)}
          aria-label={`Play ${movie.title}`}
        >
          {art ? (
            <Image
              src={art}
              alt=""
              fill
              sizes={sizes}
              priority={priority}
              className={styles.image}
            />
          ) : (
            <span className={styles.noArt} aria-hidden="true">
              <Film size={28} />
            </span>
          )}
          <span className={styles.shade} aria-hidden="true" />
          <span className={styles.ratingPill} aria-hidden="true">
            <Star size={11} fill="currentColor" strokeWidth={0} />
            {rating}
          </span>
          <span className={styles.playBadge} aria-hidden="true">
            <Play size={20} fill="currentColor" strokeWidth={0} />
          </span>
        </button>

        <Link
          href={`/movie/${movie.id}`}
          className={styles.infoBtn}
          aria-label={`More info about ${movie.title}`}
          title="More info"
        >
          <Info size={16} aria-hidden="true" />
        </Link>
      </div>

      <div className={styles.meta}>
        {/* Redundant with the ⓘ button for assistive tech, kept clickable for pointer users. */}
        <Link href={`/movie/${movie.id}`} className={styles.name} tabIndex={-1} aria-hidden="true" title={movie.title}>
          {movie.title}
        </Link>
        <p className={styles.sub}>
          {showYear ? <span>{movie.year}</span> : null}
          {showYear && showRating ? <span className={styles.sep} aria-hidden="true" /> : null}
          {showRating ? (
            <span>
              <Star size={11} fill="currentColor" strokeWidth={0} aria-hidden="true" /> {rating}
            </span>
          ) : null}
          {!showYear && !showRating ? <span>Movie</span> : null}
        </p>
      </div>
    </article>
  );
}
