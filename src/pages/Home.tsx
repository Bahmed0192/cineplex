import React, { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import HeroBanner from '@/components/sections/HeroBanner';
import MovieCard from '@/components/cards/MovieCard';
import SeriesCard from '@/components/cards/SeriesCard';
import RankingCard from '@/components/cards/RankingCard';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import SectionHeader from '@/components/ui/SectionHeader';
import ScrollRow from '@/components/ui/ScrollRow';
import ViewAllPeekCard from '@/components/ui/ViewAllPeekCard';
import {
  useTrendingMovies,
  usePopularSeries,
  useNowPlayingMovies,
  usePopularAnime,
} from '@/hooks/useTMDB';
import { useAiringAnime } from '@/hooks/useAnime';

import getImageUrl from '@/utils/getImageUrl';
import { findTrailerKey } from '@/utils/tmdbHelpers';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { getMovieDetails } from '@/api/movies';
import { getSeriesDetails } from '@/api/series';
import GenreChipFilter from '@/components/ui/GenreChipFilter';
import RevealSection from '@/components/ui/RevealSection';

// ── Memoized card wrappers ──────────────────────────────────────────────────
const MemoMovieCard = memo(MovieCard);
const MemoSeriesCard = memo(SeriesCard);
const MemoRankingCard = memo(RankingCard);

// ─────────────────────────────────────────────────────────────────────────────

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [top10Tab, setTop10Tab] = React.useState<'movies' | 'series'>('movies');

  // ── Data Queries (each section loads independently) ────────────────────────
  const { data: trendingData, isLoading: trendingLoading } = useTrendingMovies();
  const { data: seriesData, isLoading: seriesLoading } = usePopularSeries();
  const { data: nowPlayingData, isLoading: nowLoading } = useNowPlayingMovies();
  const { data: animeData, isLoading: animeLoading } = usePopularAnime();

  // Fetch currently-airing anime to correctly badge NEW EPISODE
  const { data: airingAnimeData } = useAiringAnime();

  // Query MongoDB for custom pinned hero movie ID config
  const { data: heroCuration, isLoading: curationLoading } = useQuery({
    queryKey: ['curation', 'hero'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/curation/hero');
        return res.data;
      } catch {
        return null;
      }
    },
    staleTime: 1000 * 60 * 10, // 10 min
  });

  const trendingMovies = trendingData?.results || [];
  const popularSeries = seriesData?.results || [];
  const nowPlaying = nowPlayingData?.results || [];
  const animeList = animeData?.results || [];

  // Only IDs confirmed as currently airing by TMDB on_the_air endpoint
  const airingAnimeIds = new Set<string>(
    (airingAnimeData?.results || []).map((a: any) => String(a.id))
  );

  const pinnedHeroId = heroCuration?.movieIds?.[0] || null;
  const fallbackHeroId = trendingMovies[0]?.id || null;
  const heroId = pinnedHeroId || fallbackHeroId;
  const heroMediaType = pinnedHeroId ? (heroCuration?.metadata?.mediaType || 'movie') : 'movie';

  // Hero detail query — enables once we have a heroId
  const { data: heroMovie, isLoading: movieDetailsLoading } = useQuery({
    queryKey: ['movie-details-hero-full', heroId],
    queryFn: () => getMovieDetails(heroId!),
    enabled: !!heroId && heroMediaType === 'movie',
    staleTime: 1000 * 60 * 60, // 1 hr
  });

  const { data: heroSeries, isLoading: seriesDetailsLoading } = useQuery({
    queryKey: ['series-details-hero-full', heroId],
    queryFn: () => getSeriesDetails(heroId!),
    enabled: !!heroId && heroMediaType === 'tv',
    staleTime: 1000 * 60 * 60,
  });

  const heroDetails = heroMediaType === 'tv' ? heroSeries : heroMovie;
  const heroDetailsLoading = heroMediaType === 'tv' ? seriesDetailsLoading : movieDetailsLoading;

  // ── Hero carousel only blocks the hero section, not the whole page ─────────
  const heroLoading = curationLoading || (!!heroId && heroDetailsLoading);

  // ── Build carousel items ───────────────────────────────────────────────────
  const usedIds = new Set<string>();
  const carouselItems: any[] = [];

  if (!heroLoading) {
    // Slide 1: Pinned or trending hero
    if (heroDetails && heroId) {
      carouselItems.push({
        id: String(heroId),
        title: heroCuration?.title || (heroDetails as any).title || (heroDetails as any).name || '',
        description: heroDetails.overview || '',
        rating: heroDetails.vote_average || 0,
        imageUrl: getImageUrl(heroDetails.backdrop_path || heroDetails.poster_path, 'w1280'),
        posterPath: getImageUrl(heroDetails.poster_path, 'w500'),
        genres: heroDetails.genres,
        type: heroMediaType,
        genre: pinnedHeroId ? 'FEATURED' : 'TRENDING',
        badge: pinnedHeroId ? 'FEATURED COLLECTION' : 'TRENDING BLOCKBUSTER',
        videoKey: findTrailerKey(heroDetails?.videos?.results),
      });
      usedIds.add(String(heroId));
    }

    // Slide 2: Popular TV Series
    const slide2Item = popularSeries.find((s) => !usedIds.has(String(s.id)));
    if (slide2Item) {
      carouselItems.push({
        id: String(slide2Item.id),
        title: slide2Item.name,
        description: slide2Item.overview || '',
        rating: slide2Item.vote_average || 0,
        imageUrl: getImageUrl(slide2Item.backdrop_path || slide2Item.poster_path, 'w1280'),
        posterPath: getImageUrl(slide2Item.poster_path, 'w500'),
        genreIds: slide2Item.genre_ids,
        genre: 'POPULAR',
        type: 'series',
        badge: 'POPULAR TV SERIES',
      });
      usedIds.add(String(slide2Item.id));
    }

    // Slide 3: Curated Anime
    const slide3Item = animeList.find((a) => !usedIds.has(String(a.id)));
    if (slide3Item) {
      carouselItems.push({
        id: String(slide3Item.id),
        title: slide3Item.name,
        description: slide3Item.overview || '',
        rating: slide3Item.vote_average || 0,
        imageUrl: getImageUrl(slide3Item.backdrop_path || slide3Item.poster_path, 'w1280'),
        posterPath: getImageUrl(slide3Item.poster_path, 'w500'),
        genreIds: slide3Item.genre_ids,
        genre: 'Anime',
        type: 'series',
        badge: 'CURATED ANIME',
      });
      usedIds.add(String(slide3Item.id));
    }

    // Slide 4: Now Playing Movie
    const slide4Item = nowPlaying.find((n) => !usedIds.has(String(n.id)));
    if (slide4Item) {
      carouselItems.push({
        id: String(slide4Item.id),
        title: slide4Item.title,
        description: slide4Item.overview || '',
        rating: slide4Item.vote_average || 0,
        imageUrl: getImageUrl(slide4Item.backdrop_path || slide4Item.poster_path, 'w1280'),
        posterPath: getImageUrl(slide4Item.poster_path, 'w500'),
        genreIds: slide4Item.genre_ids,
        genre: 'NOW PLAYING',
        type: 'movie',
        badge: 'NOW PLAYING HITS',
      });
      usedIds.add(String(slide4Item.id));
    }

    // Slide 5: Trending Movie
    const slide5Item = trendingMovies.find((t) => !usedIds.has(String(t.id)));
    if (slide5Item) {
      carouselItems.push({
        id: String(slide5Item.id),
        title: slide5Item.title,
        description: slide5Item.overview || '',
        rating: slide5Item.vote_average || 0,
        imageUrl: getImageUrl(slide5Item.backdrop_path || slide5Item.poster_path, 'w1280'),
        posterPath: getImageUrl(slide5Item.poster_path, 'w500'),
        genreIds: slide5Item.genre_ids,
        genre: 'TRENDING',
        type: 'movie',
        badge: 'CRITICS CHOICE',
      });
      usedIds.add(String(slide5Item.id));
    }
  }

  // ── Top 10 ──────────────────────────────────────────────────────────────────
  const top10Movies = trendingMovies.slice(0, 10);
  const top10Series = popularSeries.slice(0, 10);

  top10Movies.forEach((m) => usedIds.add(String(m.id)));
  top10Series.forEach((s) => usedIds.add(String(s.id)));

  // ── Content rows (deduped) ──────────────────────────────────────────────────
  const displayTrending = trendingMovies.filter((m) => !usedIds.has(String(m.id))).slice(0, 6);
  const displayPopularSeries = popularSeries.filter((s) => !usedIds.has(String(s.id))).slice(0, 10);
  const displayAnimeList = animeList.filter((a) => !usedIds.has(String(a.id))).slice(0, 10);
  const displayNowPlaying = nowPlaying.filter((n) => !usedIds.has(String(n.id))).slice(0, 5);

  // ── Genre chip navigation ───────────────────────────────────────────────────
  const genreChips = [
    { label: 'All', id: null, icon: 'home' },
    { label: 'Movies', id: 'movies', icon: 'movie' },
    { label: 'TV Series', id: 'series', icon: 'live_tv' },
    { label: 'Anime', id: 'anime', icon: 'movie_filter' },
  ];

  const handleSelectGenreChip = (id: number | string | null) => {
    if (id === 'movies') navigate('/movies');
    else if (id === 'series') navigate('/series');
    else if (id === 'anime') navigate('/anime');
  };

  return (
    <div className="space-y-0 pb-36 md:pb-32">
      {/* ── Hero Section ───────────────────────────────────────────────────── */}
      {heroLoading ? (
        <LoadingSkeleton type="hero" />
      ) : carouselItems.length > 0 ? (
        <HeroBanner items={carouselItems} />
      ) : null}

      {/* ── Discovery Genre Chips ───────────────────────────────────────────── */}
      <div className="max-w-container mx-auto px-5 md:px-16 -mt-8">
        <GenreChipFilter
          genres={genreChips}
          activeId={null}
          onSelect={handleSelectGenreChip}
        />
      </div>

      {/* ── Trending Movies Grid ────────────────────────────────────────────── */}
      <RevealSection>
        <section className="mt-12 max-w-container mx-auto px-5 md:px-16">
          <SectionHeader
            title="Trending Now"
            subtitle="The hottest films this week"
            viewAllHref="/movies"
          />
          {trendingLoading ? (
            <LoadingSkeleton type="grid" count={6} />
          ) : displayTrending.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 sm:gap-6">
              {displayTrending.map((movie) => (
                <MemoMovieCard
                  key={movie.id}
                  id={String(movie.id)}
                  title={movie.title}
                  posterUrl={getImageUrl(movie.poster_path)}
                  rating={movie.vote_average}
                  genre={String(movie.genre_ids?.[0] || 'Movie')}
                  year={movie.release_date?.slice(0, 4)}
                />
              ))}
            </div>
          ) : null}
        </section>
      </RevealSection>

      {/* ── Top 10 Ranking Section ──────────────────────────────────────────── */}
      {(top10Movies.length > 0 || top10Series.length > 0) && (
        <RevealSection>
          <section className="mt-16 max-w-container mx-auto px-5 md:px-16">
            {/* Tab Toggle — relative z-10 ensures heading always renders above carousel */}
            <div className="flex items-center justify-between mb-6 relative z-10">
              <SectionHeader title="Top 10" subtitle="Most-watched titles this week" />
              <div className="flex gap-1 p-0.5 bg-surface-container-high/60 rounded-lg border border-outline-variant/30">
                {(['movies', 'series'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setTop10Tab(tab)}
                    className={`px-4 py-1.5 rounded-md text-[11px] font-bold tracking-widest uppercase transition-all duration-200 cursor-pointer ${
                      top10Tab === tab
                        ? 'bg-primary text-background shadow-lg'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tab === 'movies' ? 'Movies' : 'Series'}
                  </button>
                ))}
              </div>
            </div>

            {(trendingLoading || seriesLoading) ? (
              <LoadingSkeleton type="ranking-row" />
            ) : (
            <div className="py-8 -my-4 overflow-x-clip overflow-y-visible">
              <ScrollRow>
                {(top10Tab === 'movies' ? top10Movies : top10Series).map((item, index) => (
                  <MemoRankingCard
                    key={item.id}
                    id={String(item.id)}
                    rank={index + 1}
                    title={(item as any).title || (item as any).name}
                    posterUrl={getImageUrl((item as any).poster_path)}
                    rating={(item as any).vote_average}
                    genre={String((item as any).genre_ids?.[0] || '')}
                    year={((item as any).release_date || (item as any).first_air_date)?.slice(0, 4)}
                    type={top10Tab === 'movies' ? 'movie' : 'series'}
                  />
                ))}
              </ScrollRow>
            </div>
            )}
          </section>
        </RevealSection>
      )}

      {/* ── Popular Series Carousel ─────────────────────────────────────────── */}
      <RevealSection>
        <section className="mt-14 max-w-container mx-auto px-5 md:px-16">
          <SectionHeader
            title="Popular Series"
            subtitle="Binge-worthy stories you can't miss"
            viewAllHref="/series"
          />
          {seriesLoading ? (
            <LoadingSkeleton type="ranking-row" />
          ) : displayPopularSeries.length > 0 ? (
            <ScrollRow>
              {displayPopularSeries.map((item) => (
                <MemoSeriesCard
                  key={item.id}
                  id={String(item.id)}
                  title={item.name}
                  posterUrl={getImageUrl(item.poster_path)}
                  genre="Series"
                  rating={item.vote_average}
                  year={item.first_air_date?.slice(0, 4)}
                  description={item.overview}
                  className="flex-shrink-0 w-[130px] sm:w-[200px]"
                />
              ))}
              <ViewAllPeekCard href="/series" label="More Series" />
            </ScrollRow>
          ) : null}
        </section>
      </RevealSection>

      {/* ── Section Divider ─────────────────────────────────────────────────── */}
      <div className="section-divider max-w-container mx-auto mt-14 mb-0 px-16 hidden md:block" />

      {/* ── Curated Anime Hits ──────────────────────────────────────────────── */}
      <RevealSection>
        <section className="mt-14 max-w-container mx-auto px-5 md:px-16">
          <SectionHeader
            title="Curated Anime Hits"
            subtitle="Top Japanese animation series"
            viewAllHref="/anime"
          />
          {animeLoading ? (
            <LoadingSkeleton type="ranking-row" />
          ) : displayAnimeList.length > 0 ? (
            <ScrollRow>
              {displayAnimeList.map((item) => (
                <MemoSeriesCard
                  key={item.id}
                  id={String(item.id)}
                  title={item.name}
                  posterUrl={getImageUrl(item.poster_path)}
                  genre="Anime"
                  rating={item.vote_average}
                  year={item.first_air_date?.slice(0, 4)}
                  description={item.overview}
                  className="flex-shrink-0 w-[130px] sm:w-[200px]"
                  // Only show NEW EPISODE badge for titles confirmed as currently airing
                  hasNewEpisode={airingAnimeIds.has(String(item.id))}
                />
              ))}
              <ViewAllPeekCard href="/anime" label="All Anime" />
            </ScrollRow>
          ) : null}
        </section>
      </RevealSection>

      {/* ── Now Playing Bento Grid ──────────────────────────────────────────── */}
      {nowLoading ? (
        <RevealSection>
          <div className="max-w-container mx-auto px-5 md:px-16">
            <LoadingSkeleton type="grid" count={4} />
          </div>
        </RevealSection>
      ) : displayNowPlaying.length > 0 ? (
        <RevealSection>
          <section className="mt-20 max-w-container mx-auto px-5 md:px-16">
            <SectionHeader
              title="Now Playing"
              subtitle="Fresh from cinemas, streaming now"
              viewAllHref="/movies"
            />

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-5">
              {/* ── Featured Tile (spans 2×2) ────────────────────────────────── */}
              {displayNowPlaying[0] && (
                <div
                  onClick={() => navigate(`/movies/${displayNowPlaying[0].id}`)}
                  className="md:col-span-2 md:row-span-2 relative group rounded-xl overflow-hidden border border-white/10 hover:border-primary/30 h-[420px] md:h-auto min-h-[340px] cursor-pointer transition-all duration-300 ease-premium hover:shadow-[0_20px_50px_rgba(0,0,0,0.7)]"
                >
                  <img
                    className="w-full h-full object-cover transition-transform duration-700 ease-premium group-hover:scale-[1.04]"
                    src={getImageUrl(displayNowPlaying[0].backdrop_path || displayNowPlaying[0].poster_path, 'w1280')}
                    alt={displayNowPlaying[0].title}
                  />
                  {/* Gradient layers */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1E] via-[#0A0F1E]/20 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0A0F1E]/40 via-transparent to-transparent" />
                  {/* Subtle hover scrim */}
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-premium" />

                  {/* Content */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 space-y-3">
                    {/* Badges row */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="bg-primary/20 text-primary border border-primary/30 px-2.5 py-0.5 rounded-full text-[9px] tracking-wider uppercase font-bold font-label-caps">
                        NOW PLAYING
                      </span>
                      {displayNowPlaying[0].vote_average > 0 && (
                        <span className="bg-black/60 backdrop-blur-sm border border-white/10 px-2 py-0.5 rounded-full text-[9px] font-semibold text-white flex items-center gap-1">
                          <span className="material-symbols-outlined text-primary text-[10px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                          {displayNowPlaying[0].vote_average.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-display-sm md:text-display-md text-white group-hover:text-primary transition-colors duration-300 leading-none">
                      {displayNowPlaying[0].title}
                    </h3>
                    <p className="text-on-surface-variant/80 text-sm line-clamp-2 max-w-lg leading-relaxed">
                      {displayNowPlaying[0].overview}
                    </p>
                    {/* CTA — slides up on hover */}
                    <div className="flex items-center gap-1.5 text-primary text-[11px] font-bold tracking-widest uppercase opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 ease-premium">
                      <span>View Details</span>
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Small Tiles ─────────────────────────────────────────────── */}
              {displayNowPlaying.slice(1, 5).map((movie) => (
                <div
                  key={movie.id}
                  onClick={() => navigate(`/movies/${movie.id}`)}
                  className="relative group rounded-xl overflow-hidden border border-white/10 hover:border-primary/25 h-[200px] cursor-pointer transition-all duration-300 ease-premium hover:shadow-[0_12px_30px_rgba(0,0,0,0.6)]"
                >
                  <img
                    className="w-full h-full object-cover transition-transform duration-700 ease-premium group-hover:scale-[1.06]"
                    src={getImageUrl(movie.backdrop_path || movie.poster_path, 'w500')}
                    alt={movie.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1E] via-[#0A0F1E]/40 to-transparent" />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-premium" />

                  {/* Rating pill — top-right */}
                  {movie.vote_average > 0 && (
                    <div className="absolute top-2.5 right-2.5 bg-black/70 backdrop-blur-sm border border-white/10 px-2 py-0.5 rounded-full text-[9px] font-semibold text-white flex items-center gap-1 z-10">
                      <span className="material-symbols-outlined text-primary text-[10px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                      {movie.vote_average.toFixed(1)}
                    </div>
                  )}

                  <div className="absolute bottom-3.5 left-4 right-4 space-y-0.5">
                    <h4 className="text-white font-display text-sm md:text-base group-hover:text-primary transition-colors duration-300 line-clamp-1 leading-tight">
                      {movie.title}
                    </h4>
                    <p className="text-on-surface-variant/60 text-[11px] line-clamp-1 leading-snug group-hover:text-on-surface-variant/80 transition-colors duration-300">
                      {movie.release_date?.slice(0, 4)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </RevealSection>
      ) : null}
    </div>
  );
};

export default Home;
