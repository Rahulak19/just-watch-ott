import type { Metadata } from 'next';
import { connection } from 'next/server';
import { ContentRow } from '@/components/content/ContentRow';
import { LazyRow } from '@/components/content/LazyRow';
import { Hero } from '@/components/home/Hero';
import { CatalogError } from '@/components/ui/CatalogError';
import { ROW_DEFINITIONS } from '@/lib/rows';
import { getRowMovies, TmdbConfigError } from '@/lib/tmdb';
import type { Movie } from '@/types/tmdb';

// The dashboard is statically regenerated hourly; TMDB fetches are cached for the same window.
export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

/** Deterministic daily rotation — stable across requests (good for ISR) but fresh every day. */
function pickFeatured(movies: Movie[]): Movie | null {
  const withBackdrop = movies.filter((movie) => movie.backdropPath);
  if (withBackdrop.length === 0) return null;
  const withOverview = withBackdrop.filter((movie) => movie.overview.length > 60);
  const pool = withOverview.length > 0 ? withOverview : withBackdrop;
  const day = Math.floor(Date.now() / 86_400_000);
  return pool[day % pool.length];
}

export default async function DashboardPage() {
  let trending: Movie[] = [];
  let popular: Movie[] = [];
  let failure: 'config' | 'request' | null = null;

  try {
    [trending, popular] = await Promise.all([getRowMovies('trending'), getRowMovies('popular')]);
  } catch (error) {
    failure = error instanceof TmdbConfigError ? 'config' : 'request';
  }

  if (failure) {
    // Never let a failed/empty build-time fetch become a cached ISR page:
    // bailing out to dynamic rendering means the next request retries TMDB.
    await connection();
    return (
      <main id="main" className="withNav">
        <CatalogError variant={failure} />
      </main>
    );
  }

  const featured = pickFeatured(trending) ?? pickFeatured(popular);

  if (!featured) {
    await connection();
    return (
      <main id="main" className="withNav">
        <CatalogError variant="empty" />
      </main>
    );
  }

  // Trending + Popular arrive with the server render; every row below them is
  // fetched lazily by <LazyRow /> as it approaches the viewport.
  const deferredRows = ROW_DEFINITIONS.slice(2);

  return (
    <main id="main">
      <Hero movie={featured} />

      <div className="rows">
        <ContentRow title="Trending Now" movies={trending} variant="backdrop" />
        <ContentRow title="Popular on Just Watch" movies={popular} variant="poster" />

        {deferredRows.map((row) => (
          <LazyRow
            key={row.key}
            rowKey={row.key}
            title={row.title}
            variant="poster"
            exploreHref={row.genreId ? `/search?genre=${row.genreId}` : undefined}
          />
        ))}
      </div>
    </main>
  );
}
