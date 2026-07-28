import cache from '../config/cache.js';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

const NON_NARRATIVE_GENRE_IDS = [10763, 10767, 99];
const ANIME_GENRE_ID = 16;

/** Exclude unrated (0.0) and missing vote_average entries from related-content arrays */
const filterRatedResults = (items = []) =>
  items.filter((item) => item.vote_average != null && item.vote_average > 0);

const sanitizeRelatedContent = (data) => {
  if (data?.recommendations?.results) {
    data.recommendations.results = filterRatedResults(data.recommendations.results);
  }
  if (data?.similar?.results) {
    data.similar.results = filterRatedResults(data.similar.results);
  }
  return data;
};

// Fetch helper with TMDB token authentication headers
export const tmdbFetch = async (endpoint) => {
  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  if (!token) {
    throw new Error('TMDB Access Token is missing from the environment settings.');
  }

  const response = await fetch(`${TMDB_BASE_URL}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`TMDB request failed with status: ${response.status}`);
  }

  return response.json();
};

export const getTrendingMovies = async (req, res, next) => {
  const cacheKey = 'trending_movies';
  try {
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const data = await tmdbFetch('/trending/movie/week');
    cache.set(cacheKey, data, 3600); // 1 hour TTL
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const getPopularMovies = async (req, res, next) => {
  const page = req.query.page || 1;
  const cacheKey = `popular_movies_page_${page}`;
  try {
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const data = await tmdbFetch(`/movie/popular?page=${page}`);
    cache.set(cacheKey, data, 3600); // 1 hour TTL
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const getNowPlayingMovies = async (req, res, next) => {
  const page = req.query.page || 1;
  const cacheKey = `now_playing_movies_page_${page}`;
  try {
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const data = await tmdbFetch(`/movie/now_playing?page=${page}`);
    cache.set(cacheKey, data, 3600); // 1 hour TTL
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const getMovieDetails = async (req, res, next) => {
  const { id } = req.params;
  const cacheKey = `movie_details_${id}`;
  try {
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const data = sanitizeRelatedContent(
      await tmdbFetch(`/movie/${id}?append_to_response=credits,videos,similar,recommendations,images,keywords`)
    );
    cache.set(cacheKey, data, 86400); // 24 hour TTL
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const getPopularSeries = async (req, res, next) => {
  const page = req.query.page || 1;
  const cacheKey = `popular_series_page_${page}`;
  try {
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const withoutGenres = [...NON_NARRATIVE_GENRE_IDS, ANIME_GENRE_ID].join(',');
    const data = await tmdbFetch(
      `/discover/tv?sort_by=popularity.desc&without_genres=${withoutGenres}&vote_count.gte=100&page=${page}`
    );
    cache.set(cacheKey, data, 3600); // 1 hour TTL
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const getSeriesDetails = async (req, res, next) => {
  const { id } = req.params;
  const cacheKey = `series_details_${id}`;
  try {
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const data = sanitizeRelatedContent(
      await tmdbFetch(`/tv/${id}?append_to_response=credits,videos,similar,recommendations,images,keywords`)
    );
    cache.set(cacheKey, data, 86400); // 24 hour TTL
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const getSeriesSeasonDetails = async (req, res, next) => {
  const { id, season_number } = req.params;
  const cacheKey = `series_season_${id}_${season_number}`;
  try {
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const data = await tmdbFetch(`/tv/${id}/season/${season_number}`);
    cache.set(cacheKey, data, 86400); // 24 hour TTL
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const getPopularAnime = async (req, res, next) => {
  const page = req.query.page || 1;
  const cacheKey = `popular_anime_page_${page}`;
  try {
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    // Animation (16) and Japanese original language (ja)
    const data = await tmdbFetch(`/discover/tv?with_genres=16&with_original_language=ja&page=${page}&sort_by=popularity.desc`);
    cache.set(cacheKey, data, 3600); // 1 hour TTL
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const getPersonDetails = async (req, res, next) => {
  const { id } = req.params;
  const cacheKey = `person_details_${id}`;
  try {
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const data = await tmdbFetch(`/person/${id}?append_to_response=movie_credits,tv_credits`);
    cache.set(cacheKey, data, 86400); // 24 hour TTL
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const searchMovies = async (req, res, next) => {
  const query = req.query.query || '';
  const page = req.query.page || 1;
  const type = req.query.type || 'movie'; // 'movie', 'tv', or 'person'
  
  if (!query) {
    return res.json({ results: [], page: 1, total_pages: 1, total_results: 0 });
  }

  const cacheKey = `search_${type}_${encodeURIComponent(query)}_page_${page}`;
  try {
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const data = await tmdbFetch(`/search/${type}?query=${encodeURIComponent(query)}&page=${page}`);
    cache.set(cacheKey, data, 43200); // 12 hour TTL
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const discoverMovies = async (req, res, next) => {
  const genreId = req.query.genre || '';
  const page = req.query.page || 1;
  const genreParam = genreId ? `&with_genres=${genreId}` : '';
  const excludeParam = (genreId !== '99') ? '&without_genres=99' : '';
  const cacheKey = `discover_movies_genre_${genreId}_page_${page}`;
  try {
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const data = await tmdbFetch(`/discover/movie?page=${page}${genreParam}${excludeParam}&sort_by=popularity.desc`);
    cache.set(cacheKey, data, 43200); // 12 hour TTL
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const discoverTv = async (req, res, next) => {
  const allowedParams = [
    'sort_by',
    'without_genres',
    'with_genres',
    'vote_count.gte',
    'vote_average.gte',
    'with_origin_country',
    'with_original_language',
    'page',
    'air_date.gte',
    'air_date.lte',
    'first_air_date_year'
  ];

  const cleanParams = {};

  for (const key of allowedParams) {
    if (req.query[key] !== undefined && req.query[key] !== null) {
      const val = String(req.query[key]).trim();
      if (val === '') continue;

      // Validate format
      if (key === 'page' || key === 'vote_count.gte' || key === 'first_air_date_year') {
        if (!/^\d+$/.test(val)) continue;
      }
      if (key === 'vote_average.gte') {
        if (!/^\d+(\.\d+)?$/.test(val)) continue;
      }
      if (key === 'air_date.gte' || key === 'air_date.lte') {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) continue;
      }
      if (key === 'without_genres' || key === 'with_genres') {
        if (!/^\d+(,\d+)*$/.test(val)) continue;
      }
      if (key === 'with_original_language') {
        if (!/^[a-zA-Z]{2,3}$/.test(val)) continue;
      }
      if (key === 'with_origin_country') {
        if (!/^[a-zA-Z]{2,3}(,[a-zA-Z]{2,3})*$/.test(val)) continue;
      }
      if (key === 'sort_by') {
        const allowedSort = [
          'popularity.asc', 'popularity.desc',
          'vote_average.asc', 'vote_average.desc',
          'first_air_date.asc', 'first_air_date.desc',
          'vote_count.asc', 'vote_count.desc'
        ];
        if (!allowedSort.includes(val)) continue;
      }

      cleanParams[key] = val;
    }
  }

  const queryString = new URLSearchParams(cleanParams).toString();
  const cacheKey = `discover_tv_${queryString}`;

  try {
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const data = await tmdbFetch(`/discover/tv?${queryString}`);
    cache.set(cacheKey, data, 3600); // 1 hour TTL
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const getOnTheAirSeries = async (req, res, next) => {
  const page = req.query.page || 1;
  const cleanPage = /^\d+$/.test(String(page)) ? parseInt(page) : 1;

  const withGenres = req.query.with_genres;
  const withOriginalLanguage = req.query.with_original_language;
  const withOriginCountry = req.query.with_origin_country;

  if (withGenres || withOriginalLanguage) {
    const today = new Date();
    const format = (d) => d.toISOString().split('T')[0];

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 7);

    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(today.getDate() + 7);

    const cleanParams = {
      sort_by: 'popularity.desc',
      page: cleanPage,
      'air_date.gte': format(sevenDaysAgo),
      'air_date.lte': format(sevenDaysFromNow),
    };
    if (withGenres) cleanParams.with_genres = withGenres;
    if (withOriginalLanguage) cleanParams.with_original_language = withOriginalLanguage;
    if (withOriginCountry) cleanParams.with_origin_country = withOriginCountry;

    const queryString = new URLSearchParams(cleanParams).toString();
    const cacheKey = `on_the_air_discover_${queryString}`;

    try {
      const cached = cache.get(cacheKey);
      if (cached) return res.json(cached);

      const data = await tmdbFetch(`/discover/tv?${queryString}`);
      cache.set(cacheKey, data, 3600); // 1 hour TTL
      return res.json(data);
    } catch (err) {
      return next(err);
    }
  }

  // Fallback: Standard /tv/on_the_air
  const cacheKey = `on_the_air_series_page_${cleanPage}`;
  try {
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const data = await tmdbFetch(`/tv/on_the_air?page=${cleanPage}`);
    cache.set(cacheKey, data, 3600); // 1 hour TTL
    res.json(data);
  } catch (err) {
    next(err);
  }
};
