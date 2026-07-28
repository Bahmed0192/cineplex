import React from 'react';
import { Link } from 'react-router-dom';
import { useWatchlistStore } from '@/store/watchlistStore';
import PosterImage from '@/components/ui/PosterImage';

interface RankingCardProps {
  rank: number;
  id: string;
  title: string;
  posterUrl: string;
  rating: number;
  genre: string;
  year?: string;
  type: 'movie' | 'series';
}

export const RankingCard: React.FC<RankingCardProps> = ({
  rank,
  id,
  title,
  posterUrl,
  rating,
  genre,
  year,
  type,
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
        type,
        posterUrl,
        rating,
        genre,
        year,
      });
    }
  };

  const displayYear = year ? (year.includes('-') ? year.split('-')[0] : year) : '';
  const detailUrl = type === 'movie' ? `/movies/${id}` : `/series/${id}`;

  return (
    <div className="relative flex items-end w-[160px] sm:w-[230px] flex-shrink-0 group select-none overflow-hidden">
      {/* ── Huge Rank Number ── Sits behind the poster card (z-0), completely stable & un-affected by clicks ───── */}
      <span
        className="absolute left-0 bottom-0 z-0 font-display leading-none font-bold text-surface select-none pointer-events-none rank-number"
        style={{ fontSize: 'clamp(90px, 15vw, 190px)' }}
      >
        {rank}
      </span>

      {/* ── Outer Link Container (fixed layout dimensions, no size change on hover) ── */}
      <Link
        to={detailUrl}
        className="w-[115px] sm:w-[165px] aspect-[2/3] ml-auto relative z-10 block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
      >
        {/* ── Poster Card Wrapper ── Isolated GPU-accelerated transform layer (prevents border/layout jitter) ── */}
        <div className="w-full h-full rounded-lg overflow-hidden glass-card border border-outline-variant/20 transition-all duration-300 ease-premium transform-gpu [will-change:transform] [transform:translateZ(0)] [backface-visibility:hidden] group-hover:scale-[1.04] group-active:scale-[1.04] active:scale-[1.04] group-hover:shadow-[0_16px_32px_rgba(0,0,0,0.45),0_0_24px_rgba(212,175,55,0.18)] group-hover:border-primary/20 relative">
          <PosterImage
            src={posterUrl}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 ease-premium transform-gpu [will-change:transform] group-hover:scale-[1.07] group-active:scale-[1.07]"
            loading="lazy"
          />

          {/* Watchlisted badge */}
          {isSaved && (
            <div className="absolute top-2 left-2 z-10 bg-primary text-on-primary px-1.5 py-0.5 rounded shadow-lg flex items-center justify-center border border-primary/20 pointer-events-none">
              <span className="material-symbols-outlined text-[10px]" style={{ fontVariationSettings: "'FILL' 1" }}>bookmark</span>
            </div>
          )}

          {/* Quick Add to Watchlist Button */}
          <button
            onClick={handleBookmarkClick}
            className={`absolute top-2 right-2 z-20 p-2 rounded-full border flex items-center justify-center cursor-pointer shadow-lg transition-all duration-300 hover:scale-[1.15] active:scale-95 ${
              isSaved
                ? 'bg-primary text-on-primary border-primary hover:brightness-110 shadow-primary/20'
                : 'bg-black/60 text-white border-white/20 hover:border-primary hover:text-primary hover:bg-primary/20'
            } md:opacity-0 md:group-hover:opacity-100 md:group-active:opacity-100`}
            title={isSaved ? 'Remove from Watchlist' : 'Add to Watchlist'}
          >
            <span className="material-symbols-outlined text-sm font-bold">
              {isSaved ? 'check' : 'add'}
            </span>
          </button>

          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity duration-300 ease-premium flex flex-col justify-between p-3 z-10 pointer-events-none">
            {/* Type badge */}
            <div className="flex justify-between items-start">
              <span className="bg-primary/20 text-primary border border-primary/30 px-2 py-0.5 rounded text-[8px] tracking-widest font-bold uppercase">
                {type === 'movie' ? 'Movie' : 'Series'}
              </span>
            </div>

            {/* Meta */}
            <div className="space-y-1.5">
              <h3 className="text-white font-display text-xs uppercase tracking-wide line-clamp-2 leading-tight">
                {title}
              </h3>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[11px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                <span className="text-white text-[11px] font-semibold tracking-wider font-label-caps">
                  {rating ? rating.toFixed(1) : '0.0'}
                </span>
                {displayYear && (
                  <>
                    <span className="text-white/30 text-[9px]">•</span>
                    <span className="text-white/70 text-[10px] font-medium tracking-wide uppercase font-body-sm">
                      {displayYear}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default RankingCard;
