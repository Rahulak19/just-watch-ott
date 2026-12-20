import type { MetadataRoute } from 'next';
import { getRowMovies } from '@/lib/tmdb';
import { getSiteUrl } from '@/lib/site';
import type { Movie } from '@/types/tmdb';

export const revalidate = 3600;

/** Static pages + the current trending & popular movie detail pages. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: new URL('/', site).toString(), lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: new URL('/search', site).toString(), lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: new URL('/login', site).toString(), lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ];

  let movies: Movie[] = [];
  try {
    const [trending, popular] = await Promise.all([getRowMovies('trending'), getRowMovies('popular')]);
    const seen = new Set<number>();
    movies = [...trending, ...popular].filter((movie) => {
      if (seen.has(movie.id)) return false;
      seen.add(movie.id);
      return true;
    });
  } catch {
    // A sitemap without movie pages is still valid if TMDB is unavailable at build time.
  }

  const movieRoutes: MetadataRoute.Sitemap = movies.map((movie) => ({
    url: new URL(`/movie/${movie.id}`, site).toString(),
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...movieRoutes];
}
