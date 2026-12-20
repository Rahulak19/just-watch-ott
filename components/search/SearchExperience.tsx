'use client';

import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from 'react';
import {
  ArrowRight,
  RotateCcw,
  Search,
  SearchX,
  Sparkles,
  TriangleAlert,
  X,
} from 'lucide-react';
import { MovieCard } from '@/components/content/MovieCard';
import { FILTER_GENRES, genreName } from '@/lib/genres';
import { cn } from '@/lib/utils';
import type { Movie } from '@/types/tmdb';
import styles from './SearchExperience.module.css';

const DEBOUNCE_MS = 300;
const MAX_QUERY_LENGTH = 80;
const SKELETON_COUNT = 12;

const SUGGESTIONS = ['Dune', 'Spider-Man', 'Batman', 'Oppenheimer', 'John Wick', 'Barbie'];

function normalizeQuery(value: string): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, MAX_QUERY_LENGTH);
}

function buildSearchUrl(query: string, genre: number | null): string {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (genre) params.set('genre', String(genre));
  const qs = params.toString();
  return qs ? `/search?${qs}` : '/search';
}

interface SearchExperienceProps {
  initialQuery: string;
  initialGenre: number | null;
}

/**
 * Instant search experience.
 * The URL is the source of truth for the active query/genre: typing updates
 * local state immediately, then (after a short debounce) replaces the URL so
 * searches are shareable and survive refresh. <SearchResults /> is keyed by the
 * URL state, fetches from /api/search and renders skeletons, empty and error states.
 */
export function SearchExperience({ initialQuery, initialGenre }: SearchExperienceProps) {
  const router = useRouter();
  const [input, setInput] = useState(initialQuery);
  const [genre, setGenre] = useState<number | null>(initialGenre);
  const [prevInitial, setPrevInitial] = useState({ query: initialQuery, genre: initialGenre });
  const [lastRequested, setLastRequested] = useState({ query: initialQuery, genre: initialGenre });

  // The URL changed from outside this component (navbar search, back/forward):
  // adopt it. Echoes of our own router.replace() are ignored so typing is never clobbered.
  if (prevInitial.query !== initialQuery || prevInitial.genre !== initialGenre) {
    setPrevInitial({ query: initialQuery, genre: initialGenre });
    const isEcho = lastRequested.query === initialQuery && lastRequested.genre === initialGenre;
    if (!isEcho) {
      setInput(initialQuery);
      setGenre(initialGenre);
    }
  }

  const commit = useCallback(
    (nextInput: string, nextGenre: number | null) => {
      const nextQuery = normalizeQuery(nextInput);
      setLastRequested({ query: nextQuery, genre: nextGenre });
      const nextUrl = buildSearchUrl(nextQuery, nextGenre);
      const currentUrl = buildSearchUrl(initialQuery, initialGenre);
      if (nextUrl !== currentUrl) router.replace(nextUrl, { scroll: false });
    },
    [initialGenre, initialQuery, router],
  );

  // Debounced URL sync while typing.
  useEffect(() => {
    const nextQuery = normalizeQuery(input);
    const nextUrl = buildSearchUrl(nextQuery, genre);
    const currentUrl = buildSearchUrl(initialQuery, initialGenre);
    if (nextUrl === currentUrl) return;

    const timer = window.setTimeout(() => {
      setLastRequested({ query: nextQuery, genre });
      router.replace(nextUrl, { scroll: false });
    }, DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [genre, initialGenre, initialQuery, input, router]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    commit(input, genre);
  };

  const handleClear = () => {
    setInput('');
    commit('', genre);
  };

  const handleGenre = (nextGenre: number | null) => {
    setGenre(nextGenre);
    commit(input, nextGenre);
  };

  const handleSuggestion = (term: string) => {
    setInput(term);
    setGenre(null);
    commit(term, null);
  };

  const activeQuery = normalizeQuery(initialQuery);
  const pending = normalizeQuery(input) !== activeQuery || genre !== initialGenre;
  const activeKey = `${activeQuery}\u0000${genre ?? ''}`;

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <p className={styles.eyebrow}>
          <Sparkles size={14} aria-hidden="true" />
          Discover
        </p>
        <h1 className={styles.title}>Find your next watch</h1>
        <p className={styles.lede}>
          Search thousands of movies by title, or narrow things down by genre. Results update as
          you type.
        </p>

        <form className={styles.form} role="search" onSubmit={handleSubmit}>
          <div className={styles.field}>
            <Search size={20} className={styles.fieldIcon} aria-hidden="true" />
            <input
              type="search"
              name="q"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              className={styles.input}
              placeholder="Search for a movie — try “Dune” or “Batman”"
              aria-label="Search movies by title"
              autoComplete="off"
              autoFocus={false}
              enterKeyHint="search"
              maxLength={MAX_QUERY_LENGTH}
            />
            {pending ? <span className={styles.spinner} aria-hidden="true" /> : null}
            {input ? (
              <button
                type="button"
                className={styles.clearBtn}
                onClick={handleClear}
                aria-label="Clear search"
              >
                <X size={18} aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <button type="submit" className={styles.submit}>
            <Search size={18} aria-hidden="true" />
            Search
          </button>
        </form>

        <div className={styles.genres} role="group" aria-label="Filter by genre">
          {FILTER_GENRES.map((item) => {
            const active = genre === item.id;
            return (
              <button
                key={item.name}
                type="button"
                className={cn(styles.chip, active && styles.chipActive)}
                aria-pressed={active}
                onClick={() => handleGenre(item.id)}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      </header>

      <div className={styles.results}>
        <SearchResults
          key={activeKey}
          query={activeQuery}
          genre={initialGenre}
          onSuggestion={handleSuggestion}
          onClearGenre={() => handleGenre(null)}
        />
      </div>
    </div>
  );
}

interface SearchResultsProps {
  query: string;
  genre: number | null;
  onSuggestion: (term: string) => void;
  onClearGenre: () => void;
}

type ResultState =
  | { status: 'done'; movies: Movie[] }
  | { status: 'error' };

function SearchResults({ query, genre, onSuggestion, onClearGenre }: SearchResultsProps) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ResultState | null>(null);
  const hasCriteria = Boolean(query || genre);

  useEffect(() => {
    if (!hasCriteria) return;
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (genre) params.set('genre', String(genre));

    fetch(`/api/search?${params.toString()}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Search request failed (${response.status})`);
        const data = (await response.json()) as { movies?: Movie[] };
        setState({ status: 'done', movies: Array.isArray(data.movies) ? data.movies : [] });
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setState({ status: 'error' });
      });

    return () => controller.abort();
  }, [attempt, genre, hasCriteria, query]);

  const genreLabel = useMemo(() => (genre ? genreName(genre) : null), [genre]);

  // ── Browse mode: nothing typed and no genre selected ────────────────────
  if (!hasCriteria) {
    return (
      <div className={styles.browse}>
        <section className={styles.browseCard} aria-labelledby="search-idle-heading">
          <h2 id="search-idle-heading" className={styles.browseTitle}>
            Start with a favourite
          </h2>
          <p className={styles.browseText}>
            Tap a suggestion to jump straight in, or pick a genre above to browse what’s popular.
          </p>
          <ul className={styles.suggestions}>
            {SUGGESTIONS.map((term) => (
              <li key={term}>
                <button type="button" className={styles.suggestion} onClick={() => onSuggestion(term)}>
                  {term}
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  // ── Loading ─────────────────────────────────────────────────────────────
  if (!state) {
    return (
      <div role="status" aria-live="polite" aria-busy="true">
        <span className={styles.statusLine}>Searching the catalogue…</span>
        <div className={styles.skeletonGrid} aria-hidden="true">
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <div key={index} className={styles.skelCell}>
              <div className={cn('skeleton', styles.skelArt)} />
              <div className={cn('skeleton', styles.skelTitle)} />
              <div className={cn('skeleton', styles.skelMeta)} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Error ───────────────────────────────────────────────────────────────
  if (state.status === 'error') {
    return (
      <div className={styles.stateCard} role="alert">
        <span className={styles.stateIcon} aria-hidden="true">
          <TriangleAlert size={26} />
        </span>
        <h2 className={styles.stateTitle}>Search hit a snag</h2>
        <p className={styles.stateText}>
          We couldn’t reach the movie catalogue just now. Check your connection and try again.
        </p>
        <button
          type="button"
          className={styles.stateBtn}
          onClick={() => {
            setState(null);
            setAttempt((value) => value + 1);
          }}
        >
          <RotateCcw size={16} aria-hidden="true" />
          Try again
        </button>
      </div>
    );
  }

  // ── Empty ───────────────────────────────────────────────────────────────
  if (state.movies.length === 0) {
    return (
      <div className={styles.stateCard}>
        <span className={styles.stateIcon} aria-hidden="true">
          <SearchX size={28} />
        </span>
        <h2 className={styles.stateTitle}>
          {query ? `No movies match “${query}”` : `No ${genreLabel ?? ''} movies found`}
        </h2>
        <p className={styles.stateText}>
          {genre
            ? `Try removing the ${genreLabel} filter, checking the spelling or using a shorter title.`
            : 'Check the spelling, try a shorter title, or explore one of these instead.'}
        </p>
        <div className={styles.stateActions}>
          {genre ? (
            <button type="button" className={styles.stateBtn} onClick={onClearGenre}>
              <X size={15} aria-hidden="true" />
              Clear {genreLabel} filter
            </button>
          ) : null}
          {SUGGESTIONS.slice(0, 4).map((term) => (
            <button
              key={term}
              type="button"
              className={styles.suggestion}
              onClick={() => onSuggestion(term)}
            >
              {term}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ── Results ─────────────────────────────────────────────────────────────
  const count = state.movies.length;
  return (
    <div>
      <p className={styles.statusLine} role="status" aria-live="polite">
        {query ? (
          <>
            Showing <strong>{count}</strong> {count === 1 ? 'result' : 'results'} for “{query}”
          </>
        ) : (
          <>
            Popular in <strong>{genreLabel}</strong>
          </>
        )}
        {query && genreLabel ? (
          <>
            {' '}
            in <strong>{genreLabel}</strong>
          </>
        ) : null}
      </p>
      <ul className={styles.grid}>
        {state.movies.map((movie, index) => (
          <li key={movie.id} className={styles.gridItem}>
            <MovieCard movie={movie} variant="poster" priority={index < 6} />
          </li>
        ))}
      </ul>
    </div>
  );
}
