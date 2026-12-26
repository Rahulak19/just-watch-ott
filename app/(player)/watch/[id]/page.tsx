import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WatchExperience } from '@/components/watch/WatchExperience';
import { backdropUrl } from '@/lib/images';
import { getMovieDetails } from '@/lib/tmdb';

interface WatchPageProps {
  params: Promise<{ id: string }>;
}

function parseId(raw: string): number | null {
  if (!/^\d{1,9}$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({ params }: WatchPageProps): Promise<Metadata> {
  const { id } = await params;
  const movieId = parseId(id);
  let title = 'Watch';
  if (movieId) {
    try {
      const movie = await getMovieDetails(movieId);
      if (movie) title = `Watch ${movie.title}`;
    } catch {
      // Playback does not depend on TMDB metadata; fall back to a generic title.
    }
  }
  return {
    title,
    description: 'Stream an official Hollywood trailer on Just Watch.',
    robots: { index: false, follow: false },
  };
}

export default async function WatchPage({ params }: WatchPageProps) {
  const { id } = await params;
  const movieId = parseId(id);
  if (!movieId) notFound();

  let title = 'Your movie';
  let backdrop: string | null = null;

  try {
    const movie = await getMovieDetails(movieId);
    if (!movie) notFound();
    title = movie.title;
    backdrop = backdropUrl(movie.backdrop_path, 'w1280');
  } catch (error) {
    // Re-throw Next.js navigation errors (notFound) and keep playing if TMDB is down.
    if (error && typeof error === 'object' && 'digest' in error) throw error;
  }

  return <WatchExperience movieId={movieId} title={title} backdrop={backdrop} />;
}
