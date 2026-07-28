import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useWatchlistStore } from '@/store/watchlistStore';
import GoldButton from '@/components/ui/GoldButton';
import GlassButton from '@/components/ui/GlassButton';

interface SpotlightAnime {
  id: string;
  title: string;
  overview: string;
  backdropUrl: string;
  posterUrl: string;
  rating: number;
  year?: string;
  genres?: string[];
  type?: string;
}

interface SpotlightShowcaseProps {
  anime: SpotlightAnime | null;
}

export const SpotlightShowcase: React.FC<SpotlightShowcaseProps> = ({ anime }) => {
  const navigate = useNavigate();
  const { addItem, removeItem, isInWatchlist } = useWatchlistStore();

  if (!anime) return null;

  const isSaved = isInWatchlist(anime.id);

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isSaved) {
      removeItem(anime.id);
    } else {
      addItem({
        id: anime.id,
        title: anime.title,
        type: 'series',
        posterUrl: anime.posterUrl,
        rating: anime.rating,
        genre: 'Anime',
        year: anime.year,
      });
    }
  };

  const displayYear = anime.year ? (anime.year.includes('-') ? anime.year.split('-')[0] : anime.year) : '';

  return (
    <section className="max-w-container mx-auto px-5 md:px-16 my-16">
      <div className="relative rounded-2xl overflow-hidden border border-outline-variant/30 bg-surface-container/90 backdrop-blur-md shadow-xl p-6 md:p-10 flex flex-col md:flex-row items-center gap-8 md:gap-12 min-h-[380px]">
        
        {/* Dynamic Backdrop Background */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-10 pointer-events-none transition-all duration-700 select-none scale-105 filter blur-sm"
          style={{ backgroundImage: `url(${anime.backdropUrl})` }}
        />
        
        {/* Vignette Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-surface-container via-surface-container/80 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-transparent to-transparent pointer-events-none" />

        {/* Left Side: Large Poster */}
        <div className="w-[180px] sm:w-[220px] flex-shrink-0 relative group z-10 shadow-2xl rounded-xl overflow-hidden aspect-[2/3] border border-outline-variant/30">
          <img 
            src={anime.posterUrl} 
            alt={anime.title} 
            className="w-full h-full object-cover transition-transform duration-750 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <span className="material-symbols-outlined text-4xl text-primary transform scale-75 group-hover:scale-100 transition-transform duration-300">play_circle</span>
          </div>
        </div>

        {/* Right Side: Showcase Metadata */}
        <div className="flex-1 space-y-4 md:space-y-6 z-10 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
            <span className="bg-primary/20 text-primary border border-primary/30 px-3 py-0.5 rounded-full text-[9px] tracking-widest font-extrabold uppercase font-label-caps">
              Featured Spotlight
            </span>
            {displayYear && (
              <span className="bg-surface-container-high/60 border border-outline-variant/30 text-on-surface-variant px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider">
                {displayYear}
              </span>
            )}
            <span className="bg-surface-container-high/60 border border-outline-variant/30 text-on-surface-variant px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider flex items-center gap-1">
              <span className="material-symbols-outlined text-primary text-[11px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
              {anime.rating ? anime.rating.toFixed(1) : '0.0'} Rating
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-on-surface uppercase tracking-wider leading-none">
              {anime.title}
            </h2>
            {anime.genres && anime.genres.length > 0 && (
              <p className="text-primary/80 font-semibold tracking-widest text-[10px] sm:text-xs uppercase">
                {anime.genres.join(' • ')}
              </p>
            )}
          </div>

          <p className="text-on-surface-variant text-xs sm:text-sm leading-relaxed max-w-2xl line-clamp-3 md:line-clamp-4">
            {anime.overview || "Explore this title's synopsis, cast list, community reviews, and more detailed release metadata inside our cinematic discovery page."}
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
            <GoldButton 
              onClick={() => navigate(`/series/${anime.id}`)}
              className="px-6 py-2.5 text-xs tracking-widest"
            >
              EXPLORE DETAILS
            </GoldButton>
            <GlassButton 
              onClick={handleBookmarkClick}
              icon={isSaved ? 'check' : 'bookmark'}
              className="px-5 py-2.5 text-xs tracking-widest border-outline-variant/30 hover:border-primary/30"
            >
              {isSaved ? 'SAVED TO MY LIST' : 'ADD TO MY LIST'}
            </GlassButton>
          </div>
        </div>

      </div>
    </section>
  );
};

export default SpotlightShowcase;
