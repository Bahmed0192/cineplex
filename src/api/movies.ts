import { tmdbFetch } from './tmdbClient';

export interface TMDBMovie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date: string;
  genre_ids: number[];
  overview: string;
}

export interface TMDBMovieResponse {
  results: TMDBMovie[];
  page: number;
  total_pages: number;
  total_results: number;
}

export interface TMDBMovieDetails extends TMDBMovie {
  runtime: number | null;
  budget: number;
  revenue: number;
  original_language: string;
  tagline: string | null;
  genres: { id: number; name: string }[];
  credits?: {
    cast: {
      id: number;
      name: string;
      profile_path: string | null;
      character: string;
    }[];
    crew: {
      id: number;
      name: string;
      profile_path: string | null;
      job: string;
      department: string;
    }[];
  };
  keywords?: {
    keywords: { id: number; name: string }[];
  };
  videos?: {
    results: {
      id: string;
      key: string;
      site: string;
      type: string;
      name: string;
    }[];
  };
  similar?: {
    results: TMDBMovie[];
  };
  recommendations?: {
    results: TMDBMovie[];
  };
}

export const getTrendingMovies = async (): Promise<TMDBMovieResponse> => {
  return tmdbFetch<TMDBMovieResponse>('/trending/movie/week');
};

export const getPopularMovies = async (page = 1): Promise<TMDBMovieResponse> => {
  return tmdbFetch<TMDBMovieResponse>(`/movie/popular?page=${page}`);
};

export const getNowPlayingMovies = async (page = 1): Promise<TMDBMovieResponse> => {
  return tmdbFetch<TMDBMovieResponse>(`/movie/now_playing?page=${page}`);
};

export const getMovieDetails = async (id: string | number): Promise<TMDBMovieDetails> => {
  return tmdbFetch<TMDBMovieDetails>(`/movie/${id}?append_to_response=credits,videos,similar,recommendations,keywords`);
};

export const searchMovies = async (query: string, page = 1): Promise<TMDBMovieResponse> => {
  return tmdbFetch<TMDBMovieResponse>(`/search/movie?query=${encodeURIComponent(query)}&page=${page}`);
};

export const searchSeries = async (query: string, page = 1): Promise<any> => {
  return tmdbFetch<any>(`/search/tv?query=${encodeURIComponent(query)}&page=${page}`);
};

export interface TMDBPersonSearch {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department: string;
  known_for: {
    id: number;
    title?: string;
    name?: string;
    media_type: string;
  }[];
}

export interface TMDBPersonSearchResponse {
  results: TMDBPersonSearch[];
  page: number;
  total_pages: number;
  total_results: number;
}

export const searchPeople = async (query: string, page = 1): Promise<TMDBPersonSearchResponse> => {
  return tmdbFetch<TMDBPersonSearchResponse>(`/search/person?query=${encodeURIComponent(query)}&page=${page}`);
};

export const discoverMovies = async (genreId: string | number | null, page = 1): Promise<TMDBMovieResponse> => {
  const genreQuery = genreId ? `&with_genres=${genreId}` : '';
  const excludeQuery = (genreId !== '99' && genreId !== 99) ? '&without_genres=99' : '';
  return tmdbFetch<TMDBMovieResponse>(`/discover/movie?page=${page}${genreQuery}${excludeQuery}&sort_by=popularity.desc`);
};

export const searchMulti = async (query: string, page = 1): Promise<any> => {
  return tmdbFetch<any>(`/search/multi?query=${encodeURIComponent(query)}&page=${page}`);
};
