import { tmdbFetch } from './tmdbClient';

export interface TMDBSeries {
  id: number;
  name: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  first_air_date: string;
  genre_ids: number[];
  overview: string;
  original_language?: string;
  origin_country?: string[];
}

export interface TMDBSeriesResponse {
  results: TMDBSeries[];
  page: number;
  total_pages: number;
  total_results: number;
}

export interface TMDBSeason {
  season_number: number;
  name: string;
  episode_count: number;
  air_date: string | null;
  poster_path: string | null;
}

export interface TMDBSeriesDetails extends TMDBSeries {
  genres: { id: number; name: string }[];
  number_of_seasons: number;
  number_of_episodes: number;
  status: string;
  tagline: string;
  seasons: TMDBSeason[];
  networks?: { id: number; name: string; logo_path: string | null }[];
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
    results: { id: number; name: string }[];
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
    results: TMDBSeries[];
  };
  recommendations?: {
    results: TMDBSeries[];
  };
  next_episode_to_air?: {
    id: number;
    name: string;
    overview: string;
    air_date: string;
    episode_number: number;
    season_number: number;
    still_path: string | null;
  } | null;
  last_episode_to_air?: {
    id: number;
    name: string;
    overview: string;
    air_date: string;
    episode_number: number;
    season_number: number;
    still_path: string | null;
  } | null;
}

export interface TMDBEpisode {
  id: number;
  episode_number: number;
  name: string;
  air_date: string | null;
  runtime: number | null;
  still_path: string | null;
  overview: string;
}

export interface TMDBSeasonDetails {
  id: number;
  season_number: number;
  name: string;
  episodes: TMDBEpisode[];
}

import { NON_NARRATIVE_GENRE_IDS, ANIME_FILTER } from '@/lib/tmdb-constants';

export const getTrendingSeries = async (): Promise<TMDBSeriesResponse> => {
  return tmdbFetch<TMDBSeriesResponse>('/trending/tv/week');
};

export const getPopularSeries = async (page = 1): Promise<TMDBSeriesResponse> => {
  const withoutGenres = [...NON_NARRATIVE_GENRE_IDS, ANIME_FILTER.genre].join(',');
  return tmdbFetch<TMDBSeriesResponse>(
    `/discover/tv?sort_by=popularity.desc&without_genres=${withoutGenres}&vote_count.gte=100&page=${page}`
  );
};

export const getSeriesDetails = async (id: string | number): Promise<TMDBSeriesDetails> => {
  return tmdbFetch<TMDBSeriesDetails>(`/tv/${id}?append_to_response=credits,videos,similar,recommendations,keywords`);
};

export const getSeriesSeasonDetails = async (id: string | number, seasonNumber: number): Promise<TMDBSeasonDetails> => {
  return tmdbFetch<TMDBSeasonDetails>(`/tv/${id}/season/${seasonNumber}`);
};

export const getPopularAnime = async (page = 1): Promise<TMDBSeriesResponse> => {
  return tmdbFetch<TMDBSeriesResponse>(
    `/discover/tv?sort_by=popularity.desc&with_genres=${ANIME_FILTER.genre}&with_original_language=${ANIME_FILTER.original_language}&with_origin_country=${ANIME_FILTER.origin_country}&page=${page}`
  );
};

export const getOnTheAirSeries = async (page = 1, params?: Record<string, any>): Promise<TMDBSeriesResponse> => {
  const queryObj: Record<string, string> = { page: String(page) };
  if (params) {
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null) {
        queryObj[key] = String(params[key]);
      }
    });
  }
  const query = new URLSearchParams(queryObj).toString();
  return tmdbFetch<TMDBSeriesResponse>(`/tv/on_the_air?${query}`);
};

export default getTrendingSeries;
