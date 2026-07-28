import express from 'express';
import {
  getTrendingMovies,
  getPopularMovies,
  getNowPlayingMovies,
  getMovieDetails,
  getPopularSeries,
  getSeriesDetails,
  getSeriesSeasonDetails,
  getPopularAnime,
  getPersonDetails,
  searchMovies,
  discoverMovies,
  discoverTv,
  getOnTheAirSeries,
} from '../controllers/tmdbController.js';

const router = express.Router();

router.get('/movie/trending', getTrendingMovies);
router.get('/movie/popular', getPopularMovies);
router.get('/movie/now_playing', getNowPlayingMovies);
router.get('/movie/:id', getMovieDetails);
router.get('/tv/discover', discoverTv);
router.get('/tv/on_the_air', getOnTheAirSeries);
router.get('/tv/popular', getPopularSeries);
router.get('/tv/:id/season/:season_number', getSeriesSeasonDetails);
router.get('/tv/:id', getSeriesDetails);
router.get('/anime/popular', getPopularAnime);
router.get('/person/:id', getPersonDetails);
router.get('/search', searchMovies);
router.get('/discover', discoverMovies);

export default router;
