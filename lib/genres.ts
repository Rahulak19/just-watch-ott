/** TMDB movie genre ids → display names (kept static so the UI never needs an extra request). */

export const GENRES: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Science Fiction',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};

/** Genres exposed as filters on the search page (also used by the API allow-list). */
export const FILTER_GENRES: { id: number | null; name: string }[] = [
  { id: null, name: 'All' },
  { id: 28, name: 'Action' },
  { id: 35, name: 'Comedy' },
  { id: 878, name: 'Sci-Fi' },
  { id: 27, name: 'Horror' },
  { id: 10749, name: 'Romance' },
  { id: 16, name: 'Animation' },
  { id: 53, name: 'Thriller' },
];

export function genreName(id: number): string | null {
  return GENRES[id] ?? null;
}

export function genreNames(ids: number[] | undefined, limit = 3): string[] {
  if (!ids?.length) return [];
  const names: string[] = [];
  for (const id of ids) {
    const name = GENRES[id];
    if (name) names.push(name);
    if (names.length >= limit) break;
  }
  return names;
}
