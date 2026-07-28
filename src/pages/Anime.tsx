import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usePopularAnime } from '@/hooks/useTMDB';
import {
  useTopRatedAnime,
  useAiringAnime,
  useSeasonalAnime,
  useHiddenGemsAnime,
  useClassicAnime
} from '@/hooks/useAnime';
import { getSeriesDetails, type TMDBSeriesDetails } from '@/api/series';
import getImageUrl from '@/utils/getImageUrl';

import SeriesCard from '@/components/cards/SeriesCard';
import HeroBanner from '@/components/sections/HeroBanner';
import SpotlightShowcase from '@/components/sections/SpotlightShowcase';
import AnimeDashboard from '@/components/sections/AnimeDashboard';
import VerticalRankList from '@/components/sections/VerticalRankList';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import SectionHeader from '@/components/ui/SectionHeader';
import GenreChipFilter from '@/components/ui/GenreChipFilter';
import RevealSection from '@/components/ui/RevealSection';
import ScrollRow from '@/components/ui/ScrollRow';
import ViewAllPeekCard from '@/components/ui/ViewAllPeekCard';

const ANIME_GENRES = [
  { label: 'ALL', id: null, icon: 'movie_filter' },
  { label: 'ACTION & ADVENTURE', id: 10759, icon: 'bolt' },
  { label: 'SCI-FI & FANTASY', id: 10765, icon: 'rocket_launch' },
  { label: 'COMEDY', id: 35, icon: 'mood' },
  { label: 'DRAMA', id: 18, icon: 'theater_comedy' },
  { label: 'MYSTERY', id: 9648, icon: 'visibility_off' },
];

export const AnimePage: React.FC = () => {
  const [activeGenreId, setActiveGenreId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [browseList, setBrowseList] = useState<any[]>([]);

  // ── Data Queries (progressive loading) ─────────────────────────────────────
  const { data: popularData, isLoading: popularLoading } = usePopularAnime(1);
  const { data: topRatedData, isLoading: topRatedLoading } = useTopRatedAnime(1);
  const { data: airingData, isLoading: airingLoading } = useAiringAnime(1);
  const { data: seasonalData, isLoading: seasonalLoading } = useSeasonalAnime(1);
  const { data: gemsData, isLoading: gemsLoading } = useHiddenGemsAnime(1);
  const { data: classicsData, isLoading: classicsLoading } = useClassicAnime(1);

  // Infinite Scroll query (Browse All)
  const { data: browseData, isLoading: browseLoading } = usePopularAnime(page);

  const totalPages = browseData?.total_pages || 1;

  // Append items for Browse All
  useEffect(() => {
    const results = browseData?.results || [];
    if (results.length > 0) {
      setBrowseList((prev) => {
        const ids = new Set(prev.map((a) => a.id));
        const uniqueNext = results.filter((a) => !ids.has(a.id));
        return [...prev, ...uniqueNext];
      });
    }
  }, [browseData]);

  // Infinite Scroll Handler
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 250
      ) {
        if (!browseLoading && page < totalPages) {
          setPage((prev) => prev + 1);
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [browseLoading, page, totalPages]);

  // Reset infinite scroll list on filter change
  useEffect(() => {
    setBrowseList([]);
    setPage(1);
  }, [activeGenreId]);

  // Hero Selection details
  const heroId = popularData?.results?.[0]?.id || null;
  const { data: heroDetails, isLoading: heroDetailsLoading } = useQuery({
    queryKey: ['anime-details-hero', heroId],
    queryFn: () => getSeriesDetails(heroId!),
    enabled: !!heroId,
    staleTime: 1000 * 60 * 60, // 1 hour
  });

  // Airing anime list (details are resolved progressively in the details view)
  const airingList = (airingData?.results || []) as TMDBSeriesDetails[];

  // Progressive blocks: Page initial block is only on the top popular/hero data
  const isInitialLoading = popularLoading || (!!heroId && heroDetailsLoading);

  if (isInitialLoading) {
    return (
      <div className="space-y-16 pb-32">
        <LoadingSkeleton type="hero" />
        <div className="max-w-container mx-auto px-5 md:px-16 -mt-8 flex gap-2">
          {[80, 100, 90, 80].map((w, i) => (
            <div key={i} className="h-9 shimmer rounded-full" style={{ width: w }} />
          ))}
        </div>
        <div className="max-w-container mx-auto px-5 md:px-16 space-y-4">
          <div className="h-7 shimmer rounded w-48" />
          <LoadingSkeleton type="grid" count={6} />
        </div>
      </div>
    );
  }

  // Helper to extract official Youtube trailer key
  const getTrailerKey = (details: any) => {
    const videos = details?.videos?.results || [];
    const officialTrailer =
      videos.find((v: any) => v.site === 'YouTube' && v.type === 'Trailer' && v.name.toLowerCase().includes('official')) ||
      videos.find((v: any) => v.site === 'YouTube' && v.type === 'Trailer') ||
      videos.find((v: any) => v.site === 'YouTube' && v.type === 'Teaser');
    return officialTrailer?.key;
  };

  // Hero carousel creation
  const carouselItems: any[] = [];
  const popularResults = popularData?.results || [];
  
  // Build 3 featured anime slides (slides 1-3)
  popularResults.slice(0, 3).forEach((item: any, index: number) => {
    const isHero = String(item.id) === String(heroId);
    carouselItems.push({
      id: String(item.id),
      title: item.name,
      description: item.overview || '',
      rating: item.vote_average || 0,
      imageUrl: getImageUrl(item.backdrop_path || item.poster_path, 'w1280'),
      posterPath: getImageUrl(item.poster_path, 'w500'),
      genreIds: item.genre_ids,
      genres: isHero ? heroDetails?.genres : undefined,
      genre: 'Anime',
      type: 'series',
      badge: index === 0 ? 'RECOMMENDED SERIES' : index === 1 ? 'TRENDING ANIME' : 'FAN FAVORITE',
      videoKey: isHero ? getTrailerKey(heroDetails) : undefined,
    });
  });

  // Spotlight Showcase Choice: select a popular anime that is NOT in the top 3 carousel (index 3)
  const spotlightRaw = popularResults[3] || popularResults[0];
  const spotlightAnime = spotlightRaw ? {
    id: String(spotlightRaw.id),
    title: spotlightRaw.name,
    overview: spotlightRaw.overview || '',
    backdropUrl: getImageUrl(spotlightRaw.backdrop_path || spotlightRaw.poster_path, 'w1280'),
    posterUrl: getImageUrl(spotlightRaw.poster_path, 'w500'),
    rating: spotlightRaw.vote_average || 0,
    year: spotlightRaw.first_air_date || '',
    genres: spotlightRaw.genre_ids?.slice(0, 2).map((gid: number) => {
      switch (gid) {
        case 10759: return 'Action & Adventure';
        case 10765: return 'Sci-Fi & Fantasy';
        case 35: return 'Comedy';
        case 18: return 'Drama';
        case 9648: return 'Mystery';
        default: return 'Anime';
      }
    }) || ['Anime'],
    type: 'series'
  } : null;

  // Build comprehensive dedup set: every ID shown in featured/curated sections
  const featuredIds = new Set([
    ...carouselItems.map(item => String(item.id)),
    spotlightAnime ? String(spotlightAnime.id) : '',
  ].filter(Boolean));

  // Extract section-specific lists, filtered against featuredIds
  const trendingAnime = popularResults
    .filter((item: any) => !featuredIds.has(String(item.id)))
    .slice(0, 10);

  const topRatedAnime = (topRatedData?.results || []).slice(0, 10); // Full rank list, no dedup

  const airingAnime = (airingData?.results || [])
    .filter((item: any) => !featuredIds.has(String(item.id)))
    .slice(0, 10);

  const seasonalAnime = (seasonalData?.results || [])
    .filter((item: any) => !featuredIds.has(String(item.id)))
    .slice(0, 10);

  const gemsAnime = (gemsData?.results || [])
    .filter((item: any) => !featuredIds.has(String(item.id)))
    .slice(0, 10);

  const classicsAnime = (classicsData?.results || [])
    .filter((item: any) => !featuredIds.has(String(item.id)))
    .slice(0, 10);

  // Browse All: exclude items featured in Hero / Spotlight to prevent duplicate hero banners
  const filteredBrowse = browseList.filter((a) =>
    !featuredIds.has(String(a.id)) &&
    (activeGenreId == null || a.genre_ids?.includes(activeGenreId))
  );

  return (
    <div className="space-y-0 pb-36 md:pb-32">
      {/* Hero Banner Carousel */}
      {carouselItems.length > 0 && <HeroBanner items={carouselItems} />}

      {/* Genre Filter Chips */}
      <div className="max-w-container mx-auto px-5 md:px-16 -mt-6 relative z-20">
        <div className="pb-6 border-b border-white/10">
          <GenreChipFilter
            genres={ANIME_GENRES}
            activeId={activeGenreId}
            onSelect={(id) => { setActiveGenreId(id as number | null); }}
          />
        </div>
      </div>

      {/* Unified Anime Dashboard Section (Airing Today + Latest Drops + Weekly Schedule) */}
      <RevealSection>
        <section className="mt-14">
          {airingLoading ? (
            <div className="max-w-container mx-auto px-5 md:px-16">
              <LoadingSkeleton type="ranking-row" />
            </div>
          ) : (
            <AnimeDashboard airingAnimeDetails={airingList} />
          )}
        </section>
      </RevealSection>

      {/* Trending Anime Row */}
      {trendingAnime.length > 0 && (
        <RevealSection>
          <section className="mt-14 max-w-container mx-auto px-5 md:px-16">
            <SectionHeader title="Trending Anime" subtitle="Masterpieces scaling charts this week" />
            <ScrollRow>
              {trendingAnime.map((item) => (
                <SeriesCard
                  key={item.id}
                  id={String(item.id)}
                  title={item.name}
                  posterUrl={getImageUrl(item.poster_path)}
                  genre="Anime"
                  rating={item.vote_average}
                  year={item.first_air_date?.slice(0, 4)}
                  description={item.overview}
                  className="flex-shrink-0 w-[130px] sm:w-[200px]"
                />
              ))}
              <ViewAllPeekCard href="/anime" label="All Trending" />
            </ScrollRow>
          </section>
        </RevealSection>
      )}

      {/* Featured Anime Spotlight */}
      {spotlightAnime && (
        <RevealSection>
          <section className="mt-16">
            <SpotlightShowcase anime={spotlightAnime} />
          </section>
        </RevealSection>
      )}

      {/* Split Screen Section (Top Airing + Top Rated) */}
      <RevealSection>
        <section className="mt-16 max-w-container mx-auto px-5 md:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Top Airing Anime (2:3 layout grid, 6 items) */}
            <div className="lg:col-span-2">
              <SectionHeader title="Top Airing Anime" subtitle="Currently airing anime series on Cineplex" />
              {airingLoading ? (
                <LoadingSkeleton type="grid" count={6} />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
                  {airingAnime.slice(0, 6).map((item) => (
                    <SeriesCard
                      key={item.id}
                      id={String(item.id)}
                      title={item.name}
                      posterUrl={getImageUrl(item.poster_path)}
                      genre="Anime"
                      rating={item.vote_average}
                      year={item.first_air_date?.slice(0, 4)}
                      description={item.overview}
                      className="w-full"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Highest Rated (Vertical compact rank list) */}
            <div className="h-full">
              {topRatedLoading ? (
                <div className="h-full shimmer rounded-xl min-h-[400px]" />
              ) : (
                <VerticalRankList title="Highest Rated" animeList={topRatedAnime} />
              )}
            </div>

          </div>
        </section>
      </RevealSection>

      {/* Seasonal Picks Row */}
      {seasonalAnime.length > 0 && (
        <RevealSection>
          <section className="mt-16 max-w-container mx-auto px-5 md:px-16">
            <SectionHeader title="Seasonal Picks" subtitle="Hot releases airing this season" />
            {seasonalLoading ? (
              <LoadingSkeleton type="ranking-row" />
            ) : (
              <ScrollRow>
                {seasonalAnime.map((item) => (
                  <SeriesCard
                    key={item.id}
                    id={String(item.id)}
                    title={item.name}
                    posterUrl={getImageUrl(item.poster_path)}
                    genre="Anime"
                    rating={item.vote_average}
                    year={item.first_air_date?.slice(0, 4)}
                    description={item.overview}
                    className="flex-shrink-0 w-[130px] sm:w-[200px]"
                  />
                ))}
                <ViewAllPeekCard href="/anime" label="Seasonal" />
              </ScrollRow>
            )}
          </section>
        </RevealSection>
      )}

      {/* Section Divider */}
      <div className="section-divider max-w-container mx-auto mt-16 mb-0 px-16 hidden md:block" />

      {/* Hidden Gems Row */}
      {gemsAnime.length > 0 && (
        <RevealSection>
          <section className="mt-16 max-w-container mx-auto px-5 md:px-16">
            <SectionHeader title="Hidden Gems" subtitle="Highly-rated anime that you might have missed" />
            {gemsLoading ? (
              <LoadingSkeleton type="ranking-row" />
            ) : (
              <ScrollRow>
                {gemsAnime.map((item) => (
                  <SeriesCard
                    key={item.id}
                    id={String(item.id)}
                    title={item.name}
                    posterUrl={getImageUrl(item.poster_path)}
                    genre="Anime"
                    rating={item.vote_average}
                    year={item.first_air_date?.slice(0, 4)}
                    description={item.overview}
                    className="flex-shrink-0 w-[130px] sm:w-[200px]"
                  />
                ))}
                <ViewAllPeekCard href="/anime" label="Hidden Gems" />
              </ScrollRow>
            )}
          </section>
        </RevealSection>
      )}

      {/* Classics Row */}
      {classicsAnime.length > 0 && (
        <RevealSection>
          <section className="mt-16 max-w-container mx-auto px-5 md:px-16">
            <SectionHeader title="Popular Classics" subtitle="Masterpieces that defined generations" />
            {classicsLoading ? (
              <LoadingSkeleton type="ranking-row" />
            ) : (
              <ScrollRow>
                {classicsAnime.map((item) => (
                  <SeriesCard
                    key={item.id}
                    id={String(item.id)}
                    title={item.name}
                    posterUrl={getImageUrl(item.poster_path)}
                    genre="Anime"
                    rating={item.vote_average}
                    year={item.first_air_date?.slice(0, 4)}
                    description={item.overview}
                    className="flex-shrink-0 w-[130px] sm:w-[200px]"
                  />
                ))}
                <ViewAllPeekCard href="/anime" label="Classics" />
              </ScrollRow>
            )}
          </section>
        </RevealSection>
      )}

      {/* Browse All (Infinite Scroll Grid) */}
      <RevealSection>
        <section className="mt-20 max-w-container mx-auto px-5 md:px-16 space-y-8">
          <SectionHeader
            title="Browse All Anime"
            subtitle="Explore our entire collection of Japanese animation"
          />

          {browseLoading && filteredBrowse.length === 0 ? (
            <LoadingSkeleton type="grid" count={12} />
          ) : filteredBrowse.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {filteredBrowse.map((item) => (
                  <SeriesCard
                    key={item.id}
                    id={String(item.id)}
                    title={item.name}
                    posterUrl={getImageUrl(item.poster_path)}
                    genre="Anime"
                    rating={item.vote_average}
                    year={item.first_air_date?.slice(0, 4)}
                    description={item.overview}
                    className="w-full"
                  />
                ))}
              </div>

              {/* Bottom Loading Spinner */}
              {browseLoading && page > 1 && (
                <div className="py-8 flex justify-center">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-white/15 p-12 flex flex-col items-center justify-center text-center bg-white/2">
              <span className="material-symbols-outlined text-3xl text-primary/45 mb-2 animate-pulse">search_off</span>
              <h4 className="font-display text-base text-white/70 uppercase tracking-wider">No Matches Found</h4>
              <p className="text-on-surface-variant text-xs mt-2 max-w-xs leading-relaxed">
                We couldn't find any anime in this category. Toggle other genre chips to explore.
              </p>
            </div>
          )}
        </section>
      </RevealSection>
    </div>
  );
};

export default AnimePage;
