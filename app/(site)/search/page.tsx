import type { Metadata } from 'next';
import { SearchExperience } from '@/components/search/SearchExperience';
import { FILTER_GENRES } from '@/lib/genres';

export const metadata: Metadata = {
  title: 'Search movies',
  description:
    'Search thousands of movies by title or browse by genre — action, comedy, sci-fi, horror, romance, animation and more.',
  alternates: { canonical: '/search' },
};

interface SearchPageProps {
  searchParams: Promise<{ q?: string | string[]; genre?: string | string[] }>;
}

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

function normalizeQuery(raw: string | undefined): string {
  return (raw ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);
}

function parseGenre(raw: string | undefined): number | null {
  if (!raw) return null;
  const id = Number(raw);
  return Number.isInteger(id) && FILTER_GENRES.some((genre) => genre.id === id) ? id : null;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const initialQuery = normalizeQuery(first(params.q));
  const initialGenre = parseGenre(first(params.genre));

  return (
    <main id="main" className="withNav">
      <SearchExperience initialQuery={initialQuery} initialGenre={initialGenre} />
    </main>
  );
}
