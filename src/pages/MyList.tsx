import React from 'react';
import { useWatchlistStore } from '@/store/watchlistStore';
import type { MediaItem } from '@/store/watchlistStore';
import MovieCard from '@/components/cards/MovieCard';
import SeriesCard from '@/components/cards/SeriesCard';
import EmptyState from '@/components/states/EmptyState';
import PageHeader from '@/components/ui/PageHeader';

export const MyList: React.FC = () => {
  const { items } = useWatchlistStore();

  const renderWatchlistItem = (item: MediaItem) => {
    if (item.type === 'series') {
      return (
        <SeriesCard
          key={item.id}
          id={item.id}
          title={item.title}
          posterUrl={item.posterUrl}
          rating={item.rating}
          genre={item.genre}
          year={item.year}
        />
      );
    }

    return (
      <MovieCard
        key={item.id}
        id={item.id}
        title={item.title}
        posterUrl={item.posterUrl}
        rating={item.rating}
        genre={item.genre}
        duration={item.duration}
        year={item.year}
      />
    );
  };

  return (
    <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-8 pb-32">
      <PageHeader
        title="My Watchlist"
        subtitle="Your bookmarked and saved films"
      />

      {items.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {items.map(renderWatchlistItem)}
        </div>
      ) : (
        <div className="py-12 border border-outline-variant/20 bg-surface-container-lowest/50 rounded-xl">
          <EmptyState
            icon="bookmark_border"
            title="Your Watchlist is Empty"
            description="Explore our high-definition cinema feed and save films to watch later."
            actionLabel="Discover Movies"
            onAction={() => window.location.href = '/movies'}
          />
        </div>
      )}
    </div>
  );
};

export default MyList;
