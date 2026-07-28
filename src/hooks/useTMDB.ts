import { useQuery } from '@tanstack/react-query';
import {
  getTrendingMovies,
  getPopularMovies,
  getNowPlayingMovies,
  getMovieDetails,
  searchMovies,
  searchSeries,
  searchPeople,
  searchMulti,
  discoverMovies,
} from '@/api/movies';
import {
  getTrendingSeries,
  getPopularSeries,
  getSeriesDetails,
  getSeriesSeasonDetails,
  getPopularAnime,
  getOnTheAirSeries,
} from '@/api/series';
import { getPersonDetails } from '@/api/people';

export const useDiscoverMovies = (genreId: string | number | null, page = 1) =>
  useQuery({
    queryKey: ['discover', 'movies', genreId, page],
    queryFn: () => discoverMovies(genreId, page),
  });

// ---- Movies ----

export const useTrendingMovies = () =>
  useQuery({
    queryKey: ['trending', 'movies'],
    queryFn: getTrendingMovies,
  });

export const usePopularMovies = (page = 1) =>
  useQuery({
    queryKey: ['movies', 'popular', page],
    queryFn: () => getPopularMovies(page),
  });

export const useNowPlayingMovies = (page = 1) =>
  useQuery({
    queryKey: ['movies', 'now_playing', page],
    queryFn: () => getNowPlayingMovies(page),
  });

export const useMovieDetails = (id: string | number | undefined) =>
  useQuery({
    queryKey: ['movie', id],
    queryFn: () => getMovieDetails(id!),
    enabled: !!id,
  });

export const useSearchMovies = (query: string, page = 1) =>
  useQuery({
    queryKey: ['search', 'movies', query, page],
    queryFn: () => searchMovies(query, page),
    enabled: query.trim().length > 0,
  });

export const useSearchSeries = (query: string, page = 1) =>
  useQuery({
    queryKey: ['search', 'series', query, page],
    queryFn: () => searchSeries(query, page),
    enabled: query.trim().length > 0,
  });

export const useSearchPeople = (query: string, page = 1) =>
  useQuery({
    queryKey: ['search', 'people', query, page],
    queryFn: () => searchPeople(query, page),
    enabled: query.trim().length > 0,
  });

export const useSearchMulti = (query: string, enabled = false) =>
  useQuery({
    queryKey: ['search', 'multi', query],
    queryFn: () => searchMulti(query),
    enabled: enabled && query.trim().length > 0,
  });

// ---- Series ----

export const useTrendingSeries = () =>
  useQuery({
    queryKey: ['trending', 'series'],
    queryFn: getTrendingSeries,
  });

export const usePopularSeries = (page = 1) =>
  useQuery({
    queryKey: ['series', 'popular', page],
    queryFn: () => getPopularSeries(page),
  });

export const useSeriesDetails = (id: string | number | undefined) =>
  useQuery({
    queryKey: ['series', id],
    queryFn: () => getSeriesDetails(id!),
    enabled: !!id,
  });

export const useSeriesSeasonDetails = (id: string | number | undefined, seasonNumber: number | undefined) =>
  useQuery({
    queryKey: ['series-season', id, seasonNumber],
    queryFn: () => getSeriesSeasonDetails(id!, seasonNumber!),
    enabled: !!id && seasonNumber !== undefined,
  });

export const usePopularAnime = (page = 1) =>
  useQuery({
    queryKey: ['anime', 'popular', page],
    queryFn: () => getPopularAnime(page),
  });

export const useOnTheAirSeries = (page = 1, params?: Record<string, any>) =>
  useQuery({
    queryKey: ['series', 'on_the_air', page, params],
    queryFn: () => getOnTheAirSeries(page, params),
  });

// ---- People ----

export const usePersonDetails = (id: string | number | undefined) =>
  useQuery({
    queryKey: ['person', id],
    queryFn: () => getPersonDetails(id!),
    enabled: !!id,
  });
