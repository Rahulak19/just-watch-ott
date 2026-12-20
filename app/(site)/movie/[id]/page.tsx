import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, ChevronRight, Clock, Film, Star } from 'lucide-react';
import { ContentRow } from '@/components/content/ContentRow';
import { CatalogError } from '@/components/ui/CatalogError';
import { PlayButton } from '@/components/ui/PlayButton';
import { backdropUrl, posterUrl, profileUrl } from '@/lib/images';
import { getMovieDetails, toSimilarMovies, TmdbConfigError } from '@/lib/tmdb';
import { formatCompact, formatDate, formatRating, formatRuntime, getYear, truncate } from '@/lib/utils';
import type { TmdbMovieDetails } from '@/types/tmdb';
import styles from './movie.module.css';

interface MoviePageProps {
  params: Promise<{ id: string }>;
}

function parseMovieId(raw: string): number | null {
  if (!/^\d{1,9}$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function unique(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean)));
}

function initialsFor(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export async function generateMetadata({ params }: MoviePageProps): Promise<Metadata> {
  const { id } = await params;
  const movieId = parseMovieId(id);
  if (!movieId) return { title: 'Movie not found' };

  try {
    const movie = await getMovieDetails(movieId);
    if (!movie) return { title: 'Movie not found' };

    const image = backdropUrl(movie.backdrop_path, 'w1280');
    const description =
      truncate(movie.overview, 158) ||
      `View details, cast and a playable trailer for ${movie.title} on Just Watch.`;

    return {
      title: movie.title,
      description,
      alternates: { canonical: `/movie/${movie.id}` },
      openGraph: {
        type: 'video.movie',
        title: `${movie.title} · Just Watch`,
        description,
        url: `/movie/${movie.id}`,
        images: image ? [{ url: image, width: 1280, height: 720, alt: movie.title }] : undefined,
      },
      twitter: {
        card: 'summary_large_image',
        title: `${movie.title} · Just Watch`,
        description,
        images: image ? [image] : undefined,
      },
    };
  } catch {
    return { title: 'Movie details' };
  }
}

export default async function MoviePage({ params }: MoviePageProps) {
  const { id } = await params;
  const movieId = parseMovieId(id);
  if (!movieId) notFound();

  let movie: TmdbMovieDetails | null = null;
  let failure: 'config' | 'request' | null = null;

  try {
    movie = await getMovieDetails(movieId);
  } catch (error) {
    failure = error instanceof TmdbConfigError ? 'config' : 'request';
  }

  if (failure) {
    return (
      <main id="main" className="withNav">
        <CatalogError variant={failure} />
      </main>
    );
  }

  if (!movie) notFound();

  const backdrop = backdropUrl(movie.backdrop_path, 'w1280');
  const poster = posterUrl(movie.poster_path, 'w500');
  const year = getYear(movie.release_date);
  const releaseDate = formatDate(movie.release_date);
  const runtime = formatRuntime(movie.runtime);
  const rating = formatRating(movie.vote_average);
  const cast = movie.credits?.cast.slice(0, 12) ?? [];
  const crew = movie.credits?.crew ?? [];

  const directors = unique(crew.filter((member) => member.job === 'Director').map((member) => member.name));
  const writers = unique(
    crew
      .filter((member) => ['Screenplay', 'Writer', 'Story'].includes(member.job))
      .map((member) => member.name),
  ).slice(0, 3);
  const studios = unique(movie.production_companies.map((company) => company.name)).slice(0, 2);
  const languages = unique(movie.spoken_languages.map((language) => language.english_name)).slice(0, 2);

  const facts: { label: string; value: string }[] = [
    ...(directors.length > 0 ? [{ label: 'Director', value: directors.join(', ') }] : []),
    ...(writers.length > 0 ? [{ label: 'Writers', value: writers.join(', ') }] : []),
    ...(studios.length > 0 ? [{ label: 'Studio', value: studios.join(', ') }] : []),
    ...(languages.length > 0 ? [{ label: 'Language', value: languages.join(', ') }] : []),
    ...(releaseDate ? [{ label: 'Release date', value: releaseDate }] : []),
  ];

  const similar = toSimilarMovies(movie);

  return (
    <main id="main" className={styles.page}>
      <div className={styles.hero} aria-hidden="true">
        {backdrop ? (
          <Image src={backdrop} alt="" fill priority sizes="100vw" className={styles.backdrop} />
        ) : null}
        <div className={styles.scrim} />
      </div>

      <div className={`container ${styles.layout}`}>
        <aside className={styles.posterCol}>
          <div className={styles.poster}>
            {poster ? (
              <Image
                src={poster}
                alt={`${movie.title} poster`}
                fill
                sizes="(min-width: 900px) 300px, 1px"
                className={styles.posterImg}
              />
            ) : (
              <span className={styles.posterFallback} aria-hidden="true">
                <Film size={40} />
              </span>
            )}
          </div>
        </aside>

        <div className={styles.info}>
          <nav className={styles.crumbs} aria-label="Breadcrumb">
            <Link href="/" className={styles.crumbLink}>
              Home
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page" className={styles.crumbCurrent}>
              {movie.title}
            </span>
          </nav>

          <p className={styles.eyebrow}>Movie{year ? ` · ${year}` : ''}</p>
          <h1 className={styles.title}>{movie.title}</h1>
          {movie.tagline ? <p className={styles.tagline}>“{movie.tagline}”</p> : null}

          <ul className={styles.metaList}>
            <li className={styles.rating}>
              <Star size={15} fill="currentColor" strokeWidth={0} aria-hidden="true" />
              <span>
                <span className="srOnly">Rated </span>
                {rating}
                <span className="srOnly"> out of 10</span>
              </span>
              {movie.vote_count > 0 ? (
                <span className={styles.metaMuted}>({formatCompact(movie.vote_count)} votes)</span>
              ) : null}
            </li>
            {releaseDate ? (
              <li>
                <Calendar size={15} aria-hidden="true" />
                {releaseDate}
              </li>
            ) : null}
            {runtime ? (
              <li>
                <Clock size={15} aria-hidden="true" />
                {runtime}
              </li>
            ) : null}
          </ul>

          {movie.genres.length > 0 ? (
            <ul className={styles.genres} aria-label="Genres">
              {movie.genres.map((genre) => (
                <li key={genre.id}>
                  <Link href={`/search?genre=${genre.id}`} className={styles.genre}>
                    {genre.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          <p className={styles.overview}>{movie.overview || 'No synopsis is available for this title yet.'}</p>

          <div className={styles.actions}>
            <PlayButton movieId={movie.id} movieTitle={movie.title} size="lg" />
            <Link href="/" className={styles.backBtn}>
              <ArrowLeft size={17} aria-hidden="true" />
              Back to dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className={`container ${styles.details}`}>
        {facts.length > 0 ? (
          <section aria-labelledby="facts-heading">
            <h2 id="facts-heading" className={styles.sectionTitle}>
              The details
            </h2>
            <dl className={styles.facts}>
              {facts.map((fact) => (
                <div key={fact.label} className={styles.fact}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {cast.length > 0 ? (
          <section aria-labelledby="cast-heading">
            <h2 id="cast-heading" className={styles.sectionTitle}>
              Top billed cast
            </h2>
            <ul className={styles.castGrid}>
              {cast.map((member) => {
                const src = profileUrl(member.profile_path);
                return (
                  <li key={member.id} className={styles.castItem}>
                    <div className={styles.castAvatar}>
                      {src ? (
                        <Image
                          src={src}
                          alt=""
                          width={96}
                          height={96}
                          sizes="72px"
                          className={styles.castImg}
                        />
                      ) : (
                        <span className={styles.castInitials} aria-hidden="true">
                          {initialsFor(member.name)}
                        </span>
                      )}
                    </div>
                    <p className={styles.castName}>{member.name}</p>
                    {member.character ? <p className={styles.castRole}>{member.character}</p> : null}
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
      </div>

      {similar.length > 0 ? <ContentRow title="More like this" movies={similar} variant="poster" /> : null}
    </main>
  );
}
