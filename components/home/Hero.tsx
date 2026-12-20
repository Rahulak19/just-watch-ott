import Image from 'next/image';
import Link from 'next/link';
import { Info, Star } from 'lucide-react';
import { genreNames } from '@/lib/genres';
import { backdropUrl } from '@/lib/images';
import { formatCompact, formatRating } from '@/lib/utils';
import { PlayButton } from '@/components/ui/PlayButton';
import type { Movie } from '@/types/tmdb';
import styles from './Hero.module.css';

/** Full-bleed featured banner at the top of the dashboard. */
export function Hero({ movie }: { movie: Movie }) {
  const image = backdropUrl(movie.backdropPath, 'original') ?? backdropUrl(movie.backdropPath, 'w1280');
  const genres = genreNames(movie.genreIds, 3);

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className={styles.backdrop}
        />
      ) : (
        <div className={styles.fallback} aria-hidden="true" />
      )}
      <div className={styles.scrim} aria-hidden="true" />

      <div className={styles.content}>
        <p className={styles.eyebrow}>
          <span className={styles.dot} aria-hidden="true" />
          Featured today
        </p>
        <h1 id="hero-title" className={styles.title}>
          {movie.title}
        </h1>

        <div className={styles.meta}>
          <span className={styles.rating}>
            <Star size={15} fill="currentColor" strokeWidth={0} aria-hidden="true" />
            <span className="srOnly">Rated </span>
            {formatRating(movie.rating)}
            <span className="srOnly"> out of 10</span>
          </span>
          {movie.voteCount > 0 ? (
            <span className={styles.metaMuted}>{formatCompact(movie.voteCount)} votes</span>
          ) : null}
          {movie.year ? <span className={styles.metaMuted}>{movie.year}</span> : null}
          <span className={styles.hd} aria-label="High definition">
            HD
          </span>
        </div>

        {genres.length > 0 ? (
          <ul className={styles.genres} aria-label="Genres">
            {genres.map((genre) => (
              <li key={genre} className={styles.genre}>
                {genre}
              </li>
            ))}
          </ul>
        ) : null}

        {movie.overview ? <p className={styles.overview}>{movie.overview}</p> : null}

        <div className={styles.actions}>
          <PlayButton movieId={movie.id} movieTitle={movie.title} size="lg" />
          <Link href={`/movie/${movie.id}`} className={styles.moreBtn} aria-label={`More info about ${movie.title}`}>
            <Info size={19} aria-hidden="true" />
            More info
          </Link>
        </div>
      </div>
    </section>
  );
}
