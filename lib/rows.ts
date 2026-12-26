/**
 * Definition of every content row on the dashboard.
 * Shared between the server (initial rows) and the client (lazy rows via /api/rows?key=…),
 * so the API can validate the key against a strict allow-list.
 */

export type RowKey =
  | 'trending'
  | 'popular'
  | 'top_rated'
  | 'action'
  | 'scifi'
  | 'comedy'
  | 'horror'
  | 'romance'
  | 'animation';

export interface RowDefinition {
  key: RowKey;
  title: string;
  /** TMDB path (without query string). */
  path: string;
  params?: Record<string, string>;
  /** When set, the "Explore all" link opens /search?genre=<id>. */
  genreId?: number;
}

const discover = (genreId: number) => ({
  with_genres: String(genreId),
  sort_by: 'popularity.desc',
  include_adult: 'false',
  'vote_count.gte': '80',
});

export const ROW_DEFINITIONS: RowDefinition[] = [
  { key: 'trending', title: 'Trending Now', path: '/trending/movie/week' },
  { key: 'popular', title: 'Popular on Just Watch', path: '/movie/popular' },
  { key: 'top_rated', title: 'Critically Acclaimed', path: '/movie/top_rated' },
  { key: 'action', title: 'Action & Adventure', path: '/discover/movie', params: discover(28), genreId: 28 },
  { key: 'scifi', title: 'Sci-Fi Worlds', path: '/discover/movie', params: discover(878), genreId: 878 },
  { key: 'comedy', title: 'Comedy Night', path: '/discover/movie', params: discover(35), genreId: 35 },
  { key: 'horror', title: 'Horror After Dark', path: '/discover/movie', params: discover(27), genreId: 27 },
  { key: 'romance', title: 'Romance', path: '/discover/movie', params: discover(10749), genreId: 10749 },
  { key: 'animation', title: 'Animation for Everyone', path: '/discover/movie', params: discover(16), genreId: 16 },
];

export const ROW_KEYS = ROW_DEFINITIONS.map((row) => row.key);

export function getRowDefinition(key: string): RowDefinition | undefined {
  return ROW_DEFINITIONS.find((row) => row.key === key);
}
