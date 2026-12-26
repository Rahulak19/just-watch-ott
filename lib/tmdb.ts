import 'server-only';

import type { RowDefinition, RowKey } from '@/lib/rows';
import { getRowDefinition } from '@/lib/rows';
import type {
  Movie,
  TmdbListResponse,
  TmdbMovie,
  TmdbMovieDetails,
} from '@/types/tmdb';

const API_BASE = 'https://api.themoviedb.org/3';
const DEFAULT_REVALIDATE = 60 * 60; // 1 hour

export class TmdbConfigError extends Error {
  constructor() {
    super('TMDB credentials are missing. Set TMDB_ACCESS_TOKEN (or TMDB_API_KEY) in .env.local.');
    this.name = 'TmdbConfigError';
  }
}

export class TmdbRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'TmdbRequestError';
    this.status = status;
  }
}

export function isTmdbConfigured(): boolean {
  return Boolean(process.env.TMDB_ACCESS_TOKEN?.trim() || process.env.TMDB_API_KEY?.trim());
}

interface TmdbFetchOptions {
  params?: Record<string, string | number | undefined>;
  /** Seconds Next.js should cache the response. */
  revalidate?: number;
}

async function tmdbFetch<T>(path: string, options: TmdbFetchOptions = {}): Promise<T> {
  const token = process.env.TMDB_ACCESS_TOKEN?.trim();
  const apiKey = process.env.TMDB_API_KEY?.trim();
  if (!token && !apiKey) throw new TmdbConfigError();

  const url = new URL(`${API_BASE}${path}`);
  url.searchParams.set('language', 'en-US');
  for (const [key, value] of Object.entries(options.params ?? {})) {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value));
  }
  // The short v3 key is only used as a query param when no v4 bearer token is set.
  if (!token && apiKey) url.searchParams.set('api_key', apiKey);

  let response: Response;
  try {
    response = await fetch(url, {
      headers: token
        ? { Authorization: `Bearer ${token}`, accept: 'application/json' }
        : { accept: 'application/json' },
      next: { revalidate: options.revalidate ?? DEFAULT_REVALIDATE },
    });
  } catch {
    throw new TmdbRequestError('Could not reach TMDB. Check your network connection.', 503);
  }

  if (!response.ok) {
    throw new TmdbRequestError(`TMDB request failed (${response.status})`, response.status);
  }

  return (await response.json()) as T;
}

/** Convert a TMDB list item into the UI's normalised Movie shape. */
export function toMovie(raw: TmdbMovie): Movie {
  return {
    id: raw.id,
    title: raw.title,
    overview: raw.overview ?? '',
    posterPath: raw.poster_path ?? null,
    backdropPath: raw.backdrop_path ?? null,
    rating: raw.vote_average ?? 0,
    voteCount: raw.vote_count ?? 0,
    year: raw.release_date ? raw.release_date.slice(0, 4) : null,
    genreIds: raw.genre_ids ?? [],
  };
}

/** Only keep entries that can actually be rendered as a card. */
function toMovieList(raw: TmdbMovie[] | undefined): Movie[] {
  if (!raw?.length) return [];
  const seen = new Set<number>();
  const movies: Movie[] = [];
  for (const item of raw) {
    if (!item || typeof item.id !== 'number' || !item.title) continue;
    if (seen.has(item.id)) continue;
    if (!item.poster_path && !item.backdrop_path) continue;
    seen.add(item.id);
    movies.push(toMovie(item));
  }
  return movies;
}

async function fetchRow(row: RowDefinition, revalidate = DEFAULT_REVALIDATE): Promise<Movie[]> {
  const data = await tmdbFetch<TmdbListResponse<TmdbMovie>>(row.path, {
    params: { page: 1, ...row.params },
    revalidate,
  });
  return toMovieList(data.results);
}

export async function getRowMovies(key: RowKey): Promise<Movie[]> {
  const definition = getRowDefinition(key);
  if (!definition) return [];
  return fetchRow(definition);
}

/** Movie details for /movie/[id], including credits and similar titles. */
export async function getMovieDetails(id: number): Promise<TmdbMovieDetails | null> {
  try {
    return await tmdbFetch<TmdbMovieDetails>(`/movie/${id}`, {
      params: { append_to_response: 'credits,similar' },
    });
  } catch (error) {
    if (error instanceof TmdbRequestError && error.status === 404) return null;
    throw error;
  }
}

/** Similar titles shaped for the UI, excluding the movie itself. */
export function toSimilarMovies(details: TmdbMovieDetails, limit = 14): Movie[] {
  const pool = details.similar?.results ?? [];
  return toMovieList(pool)
    .filter((movie) => movie.id !== details.id)
    .slice(0, limit);
}

/**
 * Instant search. A free-text query uses TMDB /search/movie; a genre-only
 * request uses /discover/movie. When both are present the search results are
 * narrowed to the chosen genre.
 */
export async function searchMovies(query: string, genreId: number | null): Promise<Movie[]> {
  if (query) {
    const data = await tmdbFetch<TmdbListResponse<TmdbMovie>>(
      '/search/movie',
      { params: { query, include_adult: 'false', page: 1 }, revalidate: 5 * 60 },
    );
    let results = data.results ?? [];
    if (genreId) results = results.filter((movie) => movie.genre_ids?.includes(genreId));
    return toMovieList(results).slice(0, 40);
  }

  if (genreId) {
    const data = await tmdbFetch<TmdbListResponse<TmdbMovie>>(
      '/discover/movie',
      {
        params: {
          with_genres: String(genreId),
          sort_by: 'popularity.desc',
          include_adult: 'false',
          'vote_count.gte': '80',
          page: 1,
        },
        revalidate: DEFAULT_REVALIDATE,
      },
    );
    return toMovieList(data.results).slice(0, 40);
  }

  return [];
}
