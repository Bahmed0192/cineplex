import React, { useState } from 'react';
import { useSearchStore } from '@/store/searchStore';
import { useSearchMovies, useSearchSeries, useSearchPeople } from '@/hooks/useTMDB';
import getImageUrl from '@/utils/getImageUrl';
import MovieCard from '@/components/cards/MovieCard';
import SeriesCard from '@/components/cards/SeriesCard';
import PersonCard from '@/components/cards/PersonCard';
import EmptyState from '@/components/states/EmptyState';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import PageHeader from '@/components/ui/PageHeader';

type SearchTab = 'movies' | 'series' | 'anime' | 'people';

export const SearchPage: React.FC = () => {
  const { query, setQuery } = useSearchStore();
  const [activeTab, setActiveTab] = useState<SearchTab>('movies');

  // Concurrently query movies, TV series, and people search endpoints
  const { data: movieData, isLoading: movieLoading } = useSearchMovies(query);
  const { data: tvData, isLoading: tvLoading } = useSearchSeries(query);
  const { data: peopleData, isLoading: peopleLoading } = useSearchPeople(query);

  const movies = movieData?.results || [];
  const rawTV = tvData?.results || [];
  const people = peopleData?.results || [];

  // Client-side splitting using Japanese Anime heuristics
  const seriesResults = rawTV.filter((item: any) => {
    const isAnime = item.genre_ids?.includes(16) && (item.origin_country?.includes('JP') || item.original_language === 'ja');
    return !isAnime;
  });

  const animeResults = rawTV.filter((item: any) => {
    const isAnime = item.genre_ids?.includes(16) && (item.origin_country?.includes('JP') || item.original_language === 'ja');
    return isAnime;
  });

  // Pick loading state based on active tab selection to keep switching snappy
  const isTabLoading =
    activeTab === 'movies' ? movieLoading :
    activeTab === 'series' || activeTab === 'anime' ? tvLoading :
    peopleLoading;

  const getActiveList = () => {
    switch (activeTab) {
      case 'movies': return movies;
      case 'series': return seriesResults;
      case 'anime': return animeResults;
      case 'people': return people;
      default: return [];
    }
  };

  const activeResultsList = getActiveList();

  const renderEmpty = () => {
    if (!query) {
      return (
        <EmptyState
          icon="search"
          title="Start Searching"
          description="Type a film title, actor name, or production keywords to explore our library."
        />
      );
    }
    
    // Distinct "No results in [category]" text state per tab
    const categoryLabels = {
      movies: 'movies',
      series: 'television series',
      anime: 'anime series',
      people: 'critics, cast, or directors',
    };

    return (
      <EmptyState
        icon="search_off"
        title={`No ${activeTab.toUpperCase()} Found`}
        description={`We couldn't locate any matching ${categoryLabels[activeTab]} for "${query}". Try adjusting your query.`}
        actionLabel="Clear Search"
        onAction={() => setQuery('')}
      />
    );
  };

  const tabs = [
    { key: 'movies' as SearchTab, label: 'Movies', count: movies.length },
    { key: 'series' as SearchTab, label: 'Series', count: seriesResults.length },
    { key: 'anime' as SearchTab, label: 'Anime', count: animeResults.length },
    { key: 'people' as SearchTab, label: 'People', count: people.length },
  ];

  return (
    <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-8 pb-32">
      {/* Search Header */}
      <div className="space-y-4">
        <PageHeader
          title="Search"
          subtitle="Explore movies, series, anime, or people..."
        />
        <div className="relative max-w-lg">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-surface-container-low border border-outline-variant/40 rounded-full px-6 py-3 text-sm text-on-surface focus:border-primary/50 outline-none pr-12"
            placeholder="Search movies, actors, keywords..."
          />
          <span className="material-symbols-outlined absolute right-5 top-1/2 -translate-y-1/2 text-on-surface-variant text-base">search</span>
        </div>
      </div>

      {/* Tabs list with count badges */}
      <div className="flex border-b border-outline-variant/30 gap-6 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`font-label-caps text-xs md:text-sm pb-4 tracking-widest border-b-2 uppercase transition-all duration-300 font-semibold flex items-center gap-2 shrink-0 ${
              activeTab === tab.key
                ? 'text-primary border-primary'
                : 'text-on-surface-variant border-transparent hover:text-on-surface'
            }`}
          >
            {tab.label}
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full transition-colors ${
              activeTab === tab.key
                ? 'bg-primary/20 text-primary'
                : 'bg-surface-container-high/50 text-on-surface-variant'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Results Grid */}
      <div className="pt-4">
        {isTabLoading ? (
          <LoadingSkeleton type="grid" count={12} />
        ) : activeResultsList.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {activeTab === 'movies' &&
              (activeResultsList as any[]).map((movie) => (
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

            {(activeTab === 'series' || activeTab === 'anime') &&
              (activeResultsList as any[]).map((tv) => (
                <SeriesCard
                  key={tv.id}
                  id={String(tv.id)}
                  title={tv.name}
                  posterUrl={getImageUrl(tv.poster_path)}
                  genre={activeTab === 'anime' ? 'Anime' : 'Series'}
                  rating={tv.vote_average}
                  year={tv.first_air_date?.slice(0, 4)}
                  description={tv.overview}
                />
              ))}

            {activeTab === 'people' &&
              (activeResultsList as any[]).map((person) => (
                <PersonCard
                  key={person.id}
                  id={String(person.id)}
                  name={person.name}
                  profilePath={person.profile_path}
                  knownFor={person.known_for_department || 'Actor'}
                />
              ))}
          </div>
        ) : (
          renderEmpty()
        )}
      </div>
    </div>
  );
};

export default SearchPage;
