/**
 * Demo playback catalogue.
 *
 * Just Watch is a portfolio demo: clicking Play on any movie streams one of
 * these official Hollywood trailers from YouTube instead of the feature film.
 * Every entry is a trailer published by the studio / rights holder on its own
 * verified channel, and every ID was checked against:
 *   1. https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json  (HTTP 200)
 *   2. https://www.youtube.com/embed/<ID>  (playable, not "UNPLAYABLE", embeddable)
 *
 * Keep this list to 12–15 entries and re-verify before adding anything.
 * No pirated or re-uploaded content belongs here.
 */

export interface DemoVideo {
  /** YouTube video ID (11 characters). */
  id: string;
  /** Title of the official trailer as reported by YouTube oEmbed. */
  title: string;
  /** Verified studio / rights-holder channel. */
  studio: string;
}

export const DEMO_VIDEOS: readonly DemoVideo[] = [
  { id: 'TcMBFSGVi1c', title: "Marvel Studios' Avengers: Endgame - Official Trailer", studio: 'Marvel Entertainment' },
  { id: '73_1biulkYk', title: 'Deadpool & Wolverine | Official Trailer', studio: 'Marvel Entertainment' },
  { id: 'u3V5KDHRQvk', title: "Marvel Studios' Guardians of the Galaxy Vol. 3 | Official Trailer", studio: 'Marvel Entertainment' },
  { id: '6ZfuNTqbHE8', title: "Marvel Studios' Avengers: Infinity War Official Trailer", studio: 'Marvel Entertainment' },
  { id: 'Way9Dexny3w', title: 'Dune: Part Two | Official Trailer', studio: 'Warner Bros.' },
  { id: 'mqqft2x_Aa4', title: 'THE BATMAN – Main Trailer', studio: 'Warner Bros.' },
  { id: 'pBk4NYhWNMM', title: 'Barbie | Main Trailer', studio: 'Warner Bros.' },
  { id: '8g18jFHCLXk', title: 'Dune | Official Main Trailer', studio: 'Warner Bros.' },
  { id: 'uYPbbksJxIg', title: 'Oppenheimer | New Trailer', studio: 'Universal Pictures' },
  { id: 'fb5ELWi-ekk', title: 'Jurassic World Dominion - Official Trailer', studio: 'Universal Pictures' },
  { id: 'qSqVVswa420', title: 'Top Gun: Maverick - Official Trailer', studio: 'Paramount Pictures' },
  { id: 'cqGjhVJWtEg', title: 'SPIDER-MAN: ACROSS THE SPIDER-VERSE - Official Trailer', studio: 'Sony Pictures Entertainment' },
  { id: 'JfVOs4VSpmA', title: 'SPIDER-MAN: NO WAY HOME - Official Trailer', studio: 'Sony Pictures Entertainment' },
  { id: 'qEVUtrk8_B4', title: 'John Wick: Chapter 4 - Official Trailer', studio: 'Lionsgate Movies' },
  { id: 'b9EkMc79ZSU', title: 'Stranger Things | Official Final Trailer', studio: 'Netflix' },
];

const STORAGE_KEY = 'justwatch:last-demo-video';
/** In-memory mirror so the same trailer is not repeated even when storage is unavailable. */
let lastPickedId: string | null = null;

function readLastId(): string | null {
  if (lastPickedId) return lastPickedId;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) lastPickedId = stored;
  } catch {
    // Storage can be blocked (private mode); the in-memory value still works.
  }
  return lastPickedId;
}

/**
 * Pick a random trailer, never the same one twice in a row.
 * @param excludeId Optional additional ID to avoid (e.g. the one currently playing).
 */
export function pickRandomDemoVideo(excludeId?: string | null): DemoVideo {
  const lastId = excludeId ?? readLastId();
  const pool = DEMO_VIDEOS.filter((video) => video.id !== lastId);
  const choices = pool.length > 0 ? pool : DEMO_VIDEOS;
  const picked = choices[Math.floor(Math.random() * choices.length)];
  lastPickedId = picked.id;
  return picked;
}

/** Persist the chosen trailer so a page refresh also avoids an immediate repeat. */
export function rememberDemoVideo(id: string): void {
  lastPickedId = id;
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Ignore blocked storage.
  }
}

export function isDemoVideoId(id: string): boolean {
  return DEMO_VIDEOS.some((video) => video.id === id);
}
