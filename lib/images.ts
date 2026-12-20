/** TMDB image CDN helpers (safe to import from client and server). */

export type TmdbImageSize = 'w185' | 'w342' | 'w500' | 'w780' | 'w1280' | 'original';

const IMAGE_BASE = 'https://image.tmdb.org/t/p';

export function tmdbImage(path: string | null | undefined, size: TmdbImageSize = 'w500'): string | null {
  if (!path) return null;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${IMAGE_BASE}/${size}${clean}`;
}

export const posterUrl = (path: string | null | undefined, size: TmdbImageSize = 'w500') => tmdbImage(path, size);
export const backdropUrl = (path: string | null | undefined, size: TmdbImageSize = 'w1280') => tmdbImage(path, size);
export const profileUrl = (path: string | null | undefined) => tmdbImage(path, 'w185');
