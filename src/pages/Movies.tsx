import React, { useState, useEffect } from 'react';
import { useSearchStore } from '@/store/searchStore';
import { usePopularMovies, useSearchMovies } from '@/hooks/useTMDB';
import getImageUrl from '@/utils/getImageUrl';
import MovieCard from '@/components/cards/MovieCard';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import EmptyState from '@/components/states/EmptyState';
import PageHeader from '@/components/ui/PageHeader';
import GenreChipFilter from '@/components/ui/GenreChipFilter';

const GENRES = [
  { label: 'ALL', id: null },
  { label: 'ACTION', id: 28 },
  { label: 'COMEDY', id: 35 },
  { label: 'DRAMA', id: 18 },
  { label: 'HORROR', id: 27 },
  { label: 'SCI-FI', id: 878 },
  { label: 'THRILLER', id: 53 },
  { label: 'ANIMATION', id: 16 },
  { label: 'DOCUMENTARY', id: 99 },
];

export const Movies: React.FC = () => {
  const { query, setQuery } = useSearchStore();
  const [activeGenreId, setActiveGenreId] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState('popularity');
  const [page, setPage] = useState(1);
  const [movies, setMovies] = useState<any[]>([]);

  const isSearching = query.trim().length > 0;
  const { data: popularData, isLoading: popularLoading } = usePopularMovies(page);
  const { data: searchData, isLoading: searchLoading } = useSearchMovies(query, page);

  const isLoading = isSearching ? searchLoading : popularLoading;
  const rawMovies = isSearching
    ? (searchData?.results || [])
    : (popularData?.results || []);

  const totalPages = isSearching
    ? (searchData?.total_pages || 1)
    : (popularData?.total_pages || 1);

  // Reset infinite scroll items list when search queries or genres filter criteria change
  useEffect(() => {
    setMovies([]);
    setPage(1);
  }, [query, activeGenreId]);

  // Append incoming TMDB page results to client movies feed list
  useEffect(() => {
    if (rawMovies.length > 0) {
      setMovies((prev) => {
        const ids = new Set(prev.map((m) => m.id));
        const uniqueNext = rawMovies.filter((m) => !ids.has(m.id));
        return [...prev, ...uniqueNext];
      });
    }
  }, [rawMovies]);

  // Infinite Scroll Listener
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

  const filteredMovies = movies
    .filter((m) => activeGenreId == null || m.genre_ids.includes(activeGenreId))
    .sort((a, b) => {
      if (sortBy === 'rating') return b.vote_average - a.vote_average;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return 0;
    });

  const showInitialLoading = isLoading && page === 1;

  return (
    <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-8 pb-32">
      <PageHeader
        title="Explore Movies"
        subtitle="Browse and filter high-definition cinema feed"
      />

      {/* Filter Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-outline-variant/30">
        <GenreChipFilter
          genres={GENRES}
          activeId={activeGenreId}
          onSelect={(id) => { setActiveGenreId(id as number | null); }}
        />

        {/* Search & Sort */}
        <div className="flex items-center gap-4">
          <div className="relative w-full md:w-64">
            <input
              type="text"
              value={query}
              onChange={(e) => { setQuery(e.target.value); }}
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-full px-5 py-2 text-sm text-on-surface focus:border-primary/50 outline-none pr-10"
              placeholder="Search movies..."
            />
            <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">search</span>
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-surface-container-low border border-outline-variant/40 rounded-full px-5 py-2 text-sm text-on-surface-variant focus:border-primary/50 outline-none cursor-pointer"
          >
            <option value="popularity">SORT BY: POPULARITY</option>
            <option value="rating">SORT BY: RATING</option>
            <option value="title">SORT BY: TITLE</option>
          </select>
        </div>
      </div>

      {showInitialLoading ? (
        <LoadingSkeleton type="grid" count={12} />
      ) : filteredMovies.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {filteredMovies.map((movie) => (
              <MovieCard
                key={movie.id}
                id={String(movie.id)}
                title={movie.title}
                posterUrl={getImageUrl(movie.poster_path)}
                rating={movie.vote_average}
                genre="Movie"
                year={movie.release_date?.slice(0, 4)}
              />
            ))}
          </div>

          {/* Bottom Loading Indicator for Infinite Scroll */}
          {isLoading && page > 1 && (
            <div className="py-8 flex justify-center">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </>
      ) : (
        <EmptyState
          icon="search_off"
          title="No Match Found"
          description="We couldn't find any movies matching your search or filters. Try adjusting your inputs."
          actionLabel="Clear Search"
          onAction={() => { setQuery(''); setActiveGenreId(null); }}
        />
      )}
    </div>
  );
};

export default Movies;
