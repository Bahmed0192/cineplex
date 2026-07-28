import React, { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/api/apiClient';
import getImageUrl from '@/utils/getImageUrl';
import SeriesCard from '@/components/cards/SeriesCard';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import PageHeader from '@/components/ui/PageHeader';
import GenreChipFilter from '@/components/ui/GenreChipFilter';

const TV_GENRES = [
  { label: 'ALL', id: null },
  { label: 'ACTION & ADVENTURE', id: 10759 },
  { label: 'DRAMA', id: 18 },
  { label: 'SCI-FI & FANTASY', id: 10765 },
  { label: 'COMEDY', id: 35 },
  { label: 'CRIME', id: 80 },
  { label: 'MYSTERY', id: 9648 },
];

export const SeriesPage: React.FC = () => {
  const [activeGenreId, setActiveGenreId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [seriesList, setSeriesList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);

  const fetchSeries = useCallback(async (genreId: number | null, pageNum: number) => {
    setIsLoading(true);
    try {
      let url = '';
      if (genreId !== null) {
        // Use discover/tv with genre filter for accurate filtering
        url = `/tmdb/tv/discover?with_genres=${genreId}&sort_by=popularity.desc&page=${pageNum}`;
      } else {
        // No genre: use popular TV endpoint, exclude anime
        url = `/tmdb/tv/popular?page=${pageNum}`;
      }
      const res = await apiClient.get(url);
      const results: any[] = res.data?.results || [];
      const pages: number = res.data?.total_pages || 1;
      setTotalPages(pages);

      setSeriesList((prev) => {
        const ids = new Set(prev.map((s) => s.id));
        const filtered = results.filter((s) => {
          // When showing "ALL" exclude anime, otherwise keep all results from discover
          if (genreId === null) {
            const isAnime = s.genre_ids?.includes(16) && (s.origin_country?.includes('JP') || s.original_language === 'ja');
            return !isAnime && !ids.has(s.id);
          }
          return !ids.has(s.id);
        });
        return pageNum === 1 ? filtered : [...prev, ...filtered];
      });
    } catch (err) {
      console.error('Failed to fetch series:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch when genre or page changes
  useEffect(() => {
    fetchSeries(activeGenreId, page);
  }, [activeGenreId, page, fetchSeries]);

  // Reset on genre change
  const handleGenreSelect = (id: number | string | null) => {
    const numId = typeof id === 'number' ? id : null;
    setActiveGenreId(numId);
    setSeriesList([]);
    setPage(1);
  };

  // Infinite Scroll
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 250
      ) {
        if (!isLoading && page < totalPages) {
          setPage((prev) => prev + 1);
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isLoading, page, totalPages]);

  const showInitialLoading = isLoading && page === 1;

  return (
    <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-8 pb-32">
      <PageHeader
        title="Explore Series"
        subtitle="Discover dynamic storytelling episodic sagas"
      />

      {/* Genre Filter Chips */}
      <div className="pb-4 border-b border-white/10">
        <GenreChipFilter
          genres={TV_GENRES}
          activeId={activeGenreId}
          onSelect={handleGenreSelect}
        />
      </div>

      {showInitialLoading ? (
        <LoadingSkeleton type="grid" count={12} />
      ) : (
        <>
          {seriesList.length === 0 && !isLoading ? (
            <div className="rounded-xl border border-dashed border-white/15 p-12 flex flex-col items-center justify-center text-center bg-white/2">
              <span className="material-symbols-outlined text-3xl text-primary/45 mb-2 animate-pulse">search_off</span>
              <h4 className="font-display text-base text-white/70 uppercase tracking-wider">No Matches Found</h4>
              <p className="text-on-surface-variant text-xs mt-2 max-w-xs leading-relaxed">
                We couldn't find any series in this category. Try selecting a different genre.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
              {seriesList.map((item) => (
                <SeriesCard
                  key={item.id}
                  id={String(item.id)}
                  title={item.name}
                  posterUrl={getImageUrl(item.poster_path)}
                  genre="Series"
                  rating={item.vote_average}
                  year={item.first_air_date?.slice(0, 4)}
                  description={item.overview}
                  className="w-full"
                />
              ))}
            </div>
          )}

          {/* Bottom Loading Spinner */}
          {isLoading && page > 1 && (
            <div className="py-8 flex justify-center">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SeriesPage;
