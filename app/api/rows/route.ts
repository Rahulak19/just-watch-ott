import { NextResponse, type NextRequest } from 'next/server';
import { getRowDefinition } from '@/lib/rows';
import { getRowMovies, TmdbConfigError, TmdbRequestError } from '@/lib/tmdb';

export const dynamic = 'force-dynamic';

/**
 * GET /api/rows?key=top_rated
 * Serves one lazily-loaded dashboard row. The key is validated against the
 * allow-list in lib/rows.ts so clients can never hit arbitrary TMDB paths.
 */
export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get('key') ?? '';
  const definition = getRowDefinition(key);

  if (!definition) {
    return NextResponse.json(
      { error: 'Unknown row key.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  try {
    const movies = await getRowMovies(definition.key);
    return NextResponse.json(
      { key: definition.key, title: definition.title, movies },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      },
    );
  } catch (error) {
    if (error instanceof TmdbConfigError) {
      return NextResponse.json(
        { error: 'The movie catalogue is not configured on the server.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    if (error instanceof TmdbRequestError && error.status === 404) {
      return NextResponse.json({ key: definition.key, title: definition.title, movies: [] });
    }
    return NextResponse.json(
      { error: 'Could not load this collection right now.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
