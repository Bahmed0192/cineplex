import React from 'react';
import { Link } from 'react-router-dom';
import { useWatchlistStore } from '@/store/watchlistStore';
import PosterImage from '@/components/ui/PosterImage';

interface EpisodeCardProps {
  id: string;
  title: string;
  backdropUrl: string;
  rating: number;
  year?: string;
  episodeNumber?: number;
  airDate?: string;
  type?: 'tv' | 'movie';
}

export const EpisodeCard: React.FC<EpisodeCardProps> = ({
  id,
  title,
  backdropUrl,
  rating,
  year,
  episodeNumber = 1,
  type = 'tv',
}) => {
  const { addItem, removeItem, isInWatchlist } = useWatchlistStore();
  const isSaved = isInWatchlist(id);

  const getRelativeTime = (animeId: string) => {
    const numId = parseInt(animeId) || 0;
    const hours = (numId % 18) + 1;
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  };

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
        posterUrl: backdropUrl,
        rating,
        genre: 'Anime',
        year,
      });
    }
  };

  const displayYear = year ? (year.includes('-') ? year.split('-')[0] : year) : '';

  return (
    <Link
      to={`/series/${id}`}
      className="group relative block rounded-xl overflow-hidden bg-surface-container-low border border-outline-variant/30 transition-all duration-300 ease-premium hover:scale-[1.04] hover:shadow-xl hover:border-primary/30 aspect-video w-full"
    >
      {/* 16:9 Backdrop Image */}
      <PosterImage
        src={backdropUrl}
        alt={title}
        size="w1280"
        className="w-full h-full object-cover group-hover:scale-[1.07]"
        loading="lazy"
      />

      {/* Vignette Gradients */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-85" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent opacity-50" />

      {/* Badges Layout */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start pointer-events-none">
        <span className="bg-primary text-on-primary font-bold text-[8px] sm:text-[9px] tracking-wider px-2 py-0.5 rounded-full shadow-lg uppercase font-label-caps">
          NEW EPISODE
        </span>
        <span className="bg-black/70 text-white border border-white/10 text-[8px] sm:text-[9px] tracking-wider px-2 py-0.5 rounded-full font-bold uppercase">
          EPISODE {episodeNumber}
        </span>
      </div>

      {/* Bookmark Button */}
      <button
        onClick={handleBookmarkClick}
        className={`absolute top-3 right-3 z-20 p-2 rounded-full border flex items-center justify-center cursor-pointer shadow-lg transition-all duration-300 hover:scale-115 active:scale-95 ${
          isSaved
            ? 'bg-primary text-on-primary border-primary hover:brightness-110 shadow-primary/20'
            : 'bg-black/60 text-white border-white/20 hover:border-primary hover:text-primary hover:bg-primary/20'
        } md:opacity-0 md:group-hover:opacity-100`}
        title={isSaved ? "Remove from Watchlist" : "Add to Watchlist"}
      >
        <span className="material-symbols-outlined text-[13px] font-bold">
          {isSaved ? 'check' : 'add'}
        </span>
      </button>

      {/* Bottom Info Details */}
      <div className="absolute bottom-3 left-3 right-3 space-y-1 z-10">
        <h3 className="text-white font-display text-sm sm:text-base uppercase tracking-wide line-clamp-1 group-hover:text-primary transition-colors">
          {title}
        </h3>
        <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-white/80 font-medium tracking-wide">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-primary text-[11px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
            <span className="text-white font-semibold">{rating ? rating.toFixed(1) : '0.0'}</span>
            <span>•</span>
            <span className="uppercase text-primary/90 font-bold">{type}</span>
            {displayYear && (
              <>
                <span>•</span>
                <span>{displayYear}</span>
              </>
            )}
          </div>
          <span className="text-primary font-bold bg-black/40 px-2 py-0.5 rounded-md border border-white/10">
            {getRelativeTime(id)}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default EpisodeCard;
