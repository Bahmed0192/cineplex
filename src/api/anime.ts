import { tmdbFetch } from './tmdbClient';
import { ANIME_FILTER } from '@/lib/tmdb-constants';
import type { TMDBSeriesResponse } from './series';

// Base query shared across all anime discover calls
const BASE = `with_genres=${ANIME_FILTER.genre}&with_original_language=${ANIME_FILTER.original_language}&with_origin_country=${ANIME_FILTER.origin_country}`;

/** Most popular anime sorted by popularity */
export const getPopularAnime = async (page = 1): Promise<TMDBSeriesResponse> =>
  tmdbFetch<TMDBSeriesResponse>(
    `/discover/tv?sort_by=popularity.desc&${BASE}&vote_count.gte=50&page=${page}`
  );

/** Highest voted anime (≥ 300 votes to ensure quality) */
export const getTopRatedAnime = async (page = 1): Promise<TMDBSeriesResponse> =>
  tmdbFetch<TMDBSeriesResponse>(
    `/discover/tv?sort_by=vote_average.desc&${BASE}&vote_count.gte=300&page=${page}`
  );

/** Currently airing anime (on the air, ongoing simulcasts) */
export const getAiringAnime = async (page = 1): Promise<TMDBSeriesResponse> => {
  const today = new Date();
  const format = (d: Date) => d.toISOString().split('T')[0];

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(today.getDate() - 7);

  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(today.getDate() + 7);

  return tmdbFetch<TMDBSeriesResponse>(
    `/discover/tv?sort_by=popularity.desc&${BASE}&air_date.gte=${format(sevenDaysAgo)}&air_date.lte=${format(sevenDaysFromNow)}&page=${page}`
  );
};

/**
 * Seasonal picks — current year and current season month range.
 * Seasons: Winter (Jan–Mar), Spring (Apr–Jun), Summer (Jul–Sep), Fall (Oct–Dec)
 */
export const getSeasonalAnime = async (page = 1): Promise<TMDBSeriesResponse> => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 1–12

  let dateGte: string;
  let dateLte: string;

  if (month <= 3) {
    dateGte = `${year}-01-01`;
    dateLte = `${year}-03-31`;
  } else if (month <= 6) {
    dateGte = `${year}-04-01`;
    dateLte = `${year}-06-30`;
  } else if (month <= 9) {
    dateGte = `${year}-07-01`;
    dateLte = `${year}-09-30`;
  } else {
    dateGte = `${year}-10-01`;
    dateLte = `${year}-12-31`;
  }

  return tmdbFetch<TMDBSeriesResponse>(
    `/discover/tv?sort_by=popularity.desc&${BASE}&air_date.gte=${dateGte}&air_date.lte=${dateLte}&page=${page}`
  );
};

/**
 * Hidden gems — high rated but lower mainstream popularity
 * vote_average >= 7.5, vote_count >= 200, popularity <= 400
 */
export const getHiddenGemsAnime = async (page = 1): Promise<TMDBSeriesResponse> =>
  tmdbFetch<TMDBSeriesResponse>(
    `/discover/tv?sort_by=vote_average.desc&${BASE}&vote_average.gte=7.5&vote_count.gte=200&page=${page}`
  );

/**
 * Popular classics — anime that started airing before 2010
 * with high vote averages (legacy masterpieces)
 */
export const getClassicAnime = async (page = 1): Promise<TMDBSeriesResponse> =>
  tmdbFetch<TMDBSeriesResponse>(
    `/discover/tv?sort_by=vote_average.desc&${BASE}&vote_count.gte=500&first_air_date_year=2008&page=${page}`
  );
