import React from 'react';
import { Link } from 'react-router-dom';
import { useWatchlistStore } from '@/store/watchlistStore';
import getGenreName from '@/utils/genreMap';
import PosterImage from '@/components/ui/PosterImage';

interface SeriesCardProps {
  id: string;
  title: string;
  posterUrl: string;
  genre: string;
  rating?: number;
  year?: string;
  layout?: 'wide' | 'standard';
  episodeTag?: string;
  description?: string;
  className?: string;
  hasNewEpisode?: boolean;
}

export const SeriesCard: React.FC<SeriesCardProps> = ({
  id,
  title,
  posterUrl,
  genre,
  rating = 0,
  year,
  layout = 'standard',
  episodeTag,
  description,
  className,
  hasNewEpisode,
}) => {
  const { addItem, removeItem, isInWatchlist } = useWatchlistStore();
  const isSaved = isInWatchlist(id);

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSaved) {
      removeItem(id);
    } else {
      addItem({
        id,
        title,
        type: 'series',
        posterUrl,
        rating,
        genre,
        year,
      });
    }
  };

  const displayYear = year ? (year.includes('-') ? year.split('-')[0] : year) : '';
  const typeBadge = genre === 'Anime' ? 'Anime' : 'Series';

  if (layout === 'wide') {
    return (
      <Link to={`/series/${id}`} className={`flex-shrink-0 w-full md:w-[600px] group cursor-pointer block ${className || ''}`}>
        <div className="relative h-[400px] rounded-xl overflow-hidden border border-outline-variant/20">
          <PosterImage
            src={posterUrl}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent pointer-events-none" />
          <div className="absolute bottom-6 left-6 right-6">
            {episodeTag && (
              <span className="bg-primary-container text-on-primary-container px-2 py-0.5 rounded font-label-caps text-[10px] mb-2 inline-block">
                {episodeTag}
              </span>
            )}
            <h3 className="font-display text-display-md text-white group-hover:text-primary transition-colors">
              {title}
            </h3>
            {description && (
              <p className="text-on-surface-variant font-body-sm text-body-sm line-clamp-2 mt-1">
                {description}
              </p>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/series/${id}`}
      className={`group cursor-pointer block rounded-lg aspect-[2/3] w-full relative select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${className || ''}`}
    >
      {/* ── Poster Card Wrapper ── Isolated GPU-accelerated transform layer ── */}
      <div className="w-full h-full rounded-lg overflow-hidden glass-card border border-outline-variant/20 transition-all duration-300 ease-premium transform-gpu [will-change:transform] [transform:translateZ(0)] [backface-visibility:hidden] group-hover:scale-[1.04] group-active:scale-[1.04] active:scale-[1.04] group-hover:shadow-[0_16px_32px_rgba(0,0,0,0.45),0_0_24px_rgba(212,175,55,0.18)] group-hover:border-primary/20 relative">
        <PosterImage
          src={posterUrl}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 ease-premium transform-gpu [will-change:transform] group-hover:scale-[1.07] group-active:scale-[1.07]"
          loading="lazy"
        />
        
        {/* Badges Overlay */}
        <div className="absolute top-2 left-2 z-10 flex flex-col gap-1 items-start pointer-events-none">
          {isSaved && (
            <div className="bg-primary text-on-primary px-1.5 py-0.5 rounded shadow-lg flex items-center justify-center border border-primary/20">
              <span className="material-symbols-outlined text-[10px]" style={{ fontVariationSettings: "'FILL' 1" }}>bookmark</span>
            </div>
          )}
          {hasNewEpisode && (
            <div className="bg-primary text-background font-bold text-[8px] tracking-wider px-1.5 py-0.5 rounded shadow-lg uppercase font-label-caps border border-primary/20">
              NEW EPISODE
            </div>
          )}
        </div>

        {/* Quick Add to Watchlist Button */}
        <button
          onClick={handleBookmarkClick}
          className={`absolute top-2 right-2 z-20 p-2 rounded-full border flex items-center justify-center cursor-pointer shadow-lg transition-all duration-300 hover:scale-115 active:scale-95 ${
            isSaved
              ? 'bg-primary text-on-primary border-primary hover:brightness-110 shadow-primary/20'
              : 'bg-black/60 text-white border-white/20 hover:border-primary hover:text-primary hover:bg-primary/20'
          } md:opacity-0 md:group-hover:opacity-100 md:group-active:opacity-100`}
          title={isSaved ? "Remove from Watchlist" : "Add to Watchlist"}
        >
          <span className="material-symbols-outlined text-sm font-bold">
            {isSaved ? 'check' : 'add'}
          </span>
        </button>

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4 z-10 pointer-events-none">
          {/* Top Row: Type Badge */}
          <div className="flex justify-between items-start">
            <span className="bg-primary/20 text-primary border border-primary/30 px-2 py-0.5 rounded text-[8px] tracking-widest font-bold uppercase">
              {typeBadge}
            </span>
          </div>

          {/* Bottom Row: Title, Rating, and Meta */}
          <div className="space-y-1">
            <h3 className="text-white font-display text-sm uppercase tracking-wide line-clamp-2">
              {title}
            </h3>
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-primary text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
              <span className="text-white text-[11px] font-semibold tracking-wider font-label-caps">
                {rating ? rating.toFixed(1) : '0.0'}
              </span>
            </div>
            <p className="text-white/70 text-[10px] font-medium tracking-wide uppercase truncate font-body-sm">
              {getGenreName(genre)} {displayYear ? `• ${displayYear}` : ''}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default SeriesCard;
