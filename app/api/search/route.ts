import { NextResponse, type NextRequest } from 'next/server';
import { FILTER_GENRES } from '@/lib/genres';
import { searchMovies, TmdbConfigError, TmdbRequestError } from '@/lib/tmdb';

export const dynamic = 'force-dynamic';

const ALLOWED_GENRES = new Set(FILTER_GENRES.map((genre) => genre.id).filter((id): id is number => id !== null));
const MAX_QUERY_LENGTH = 80;

/**
 * GET /api/search?q=dune&genre=878
 * Free-text movie search with an optional genre filter. Genre-only requests
 * browse popular titles in that genre. Query and genre are strictly validated.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = (params.get('q') ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_QUERY_LENGTH);

  const rawGenre = params.get('genre');
  let genreId: number | null = null;
  if (rawGenre) {
    const parsed = Number(rawGenre);
    if (!Number.isInteger(parsed) || !ALLOWED_GENRES.has(parsed)) {
      return NextResponse.json(
        { error: 'Unsupported genre filter.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    genreId = parsed;
  }

  if (!query && !genreId) {
    return NextResponse.json(
      { query: '', genre: null, movies: [] },
      { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' } },
    );
  }

  try {
    const movies = await searchMovies(query, genreId);
    return NextResponse.json(
      { query, genre: genreId, movies },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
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
    if (error instanceof TmdbRequestError) {
      return NextResponse.json(
        { error: 'Could not search the catalogue right now.' },
        { status: error.status === 429 ? 429 : 502, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    return NextResponse.json(
      { error: 'Could not search the catalogue right now.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
