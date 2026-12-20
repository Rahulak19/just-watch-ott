/** Raw shapes returned by the TMDB REST API (v3). */

export interface TmdbMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  release_date?: string;
  genre_ids?: number[];
  popularity?: number;
}

export interface TmdbListResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface TmdbCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface TmdbCrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
}

export interface TmdbVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface TmdbMovieDetails extends Omit<TmdbMovie, 'genre_ids'> {
  genres: TmdbGenre[];
  runtime: number | null;
  tagline: string;
  status: string;
  homepage: string;
  imdb_id: string | null;
  original_language: string;
  spoken_languages: { english_name: string; iso_639_1: string; name: string }[];
  production_companies: { id: number; name: string; logo_path: string | null }[];
  credits?: {
    cast: TmdbCastMember[];
    crew: TmdbCrewMember[];
  };
  videos?: { results: TmdbVideo[] };
  similar?: TmdbListResponse<TmdbMovie>;
  recommendations?: TmdbListResponse<TmdbMovie>;
}

/** Normalised, serialisable movie used across the UI. */
export interface Movie {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  rating: number;
  voteCount: number;
  year: string | null;
  genreIds: number[];
}
