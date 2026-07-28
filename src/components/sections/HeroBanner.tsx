import React, { useState, useEffect, useRef } from 'react';
import { useWatchlistStore } from '@/store/watchlistStore';
import { useUIStore } from '@/store/uiStore';
import GoldButton from '@/components/ui/GoldButton';
import GlassButton from '@/components/ui/GlassButton';
import getGenreName from '@/utils/genreMap';
import TrailerModal from '@/components/ui/TrailerModal';

export interface HeroItem {
  id: string;
  title: string;
  description: string;
  rating: number;
  imageUrl: string;
  posterPath?: string;
  genres?: { id: number; name: string }[];
  genreIds?: number[];
  genre: string;
  type: 'movie' | 'series';
  badge: string;
  videoKey?: string;
}

interface HeroBannerProps {
  id?: string;
  title?: string;
  description?: string;
  rating?: number;
  imageUrl?: string;
  genre?: string;
  type?: 'movie' | 'series';
  badge?: string;
  posterPath?: string;
  genres?: { id: number; name: string }[];
  onTrailerClick?: () => void;
  items?: HeroItem[];
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  id,
  title,
  description,
  rating,
  imageUrl,
  genre,
  type,
  badge = 'FEATURED',
  posterPath,
  genres,
  onTrailerClick,
  items,
}) => {
  const { addItem, removeItem, isInWatchlist } = useWatchlistStore();
  const showToast = useUIStore((state) => state.showToast);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activeVideoKey, setActiveVideoKey] = useState<string | null>(null);
  const [isPosterExpanded, setIsPosterExpanded] = useState(false);
  
  const timerRef = useRef<any>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const isTouchDevice = useRef(false);

  const isCarousel = !!items && items.length > 0;
  const slideCount = isCarousel ? items.length : 1;

  useEffect(() => {
    const handleBlur = () => setIsPaused(false);
    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, []);

  useEffect(() => {
    if (!isPosterExpanded) return;
    const handleOutsideClick = () => {
      setIsPosterExpanded(false);
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [isPosterExpanded]);

  useEffect(() => {
    const shouldPause = isPaused || !!activeVideoKey;

    if (!isCarousel || shouldPause) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, 7000);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [activeIndex, isCarousel, isPaused, activeVideoKey, slideCount]);

  const currentItem = isCarousel
    ? items[activeIndex]
    : ({
        id: id || '',
        title: title || '',
        description: description || '',
        rating: rating || 0,
        imageUrl: imageUrl || '',
        posterPath,
        genres,
        genre: genre || '',
        type: type || 'movie',
        badge,
      } as HeroItem);

  const isSaved = isInWatchlist(currentItem.id);

  const handleWatchlistToggle = () => {
    if (isSaved) {
      removeItem(currentItem.id);
    } else {
      addItem({
        id: currentItem.id,
        title: currentItem.title,
        type: currentItem.type,
        posterUrl: currentItem.posterPath || currentItem.imageUrl,
        rating: currentItem.rating,
        genre: currentItem.genre,
      });
    }
  };

  const handleTrailerClick = async () => {
    if (onTrailerClick) {
      onTrailerClick();
      return;
    }

    if (currentItem.videoKey) {
      setActiveVideoKey(currentItem.videoKey);
      return;
    }

    showToast('Trailer feature unavailable for this item.', 'info');
  };

  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % slideCount);
  };

  const prevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const handleMouseEnter = () => {
    if (!isTouchDevice.current) {
      setIsPaused(true);
    }
  };

  const handleMouseLeave = () => {
    if (!isTouchDevice.current) {
      setIsPaused(false);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    isTouchDevice.current = true;
    setIsPaused(true);
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    setIsPaused(false);
    if (!touchStartX.current || !touchEndX.current) return;

    const diff = touchStartX.current - touchEndX.current;
    const threshold = 50;

    if (diff > threshold) {
      nextSlide();
    } else if (diff < -threshold) {
      prevSlide();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  const displayGenres = currentItem.genres || 
    (currentItem.genreIds || []).slice(0, 3).map((gId) => ({ id: gId, name: getGenreName(gId) }));

  const displayTypeLabel = (currentItem.genre === 'Anime' || currentItem.badge?.includes('ANIME'))
    ? 'Anime'
    : (currentItem.type === 'movie' ? 'Movie' : 'Series');

  return (
    <header
      className="relative w-full h-[62vh] md:h-[72vh] lg:h-[82vh] min-h-[480px] md:min-h-[580px] lg:min-h-[660px] max-h-[700px] -mt-16 md:-mt-24 overflow-hidden select-none flex flex-col justify-end pt-24 md:pt-32 pb-12 md:pb-16 group"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Backdrop Image */}
      <div className="absolute inset-0 z-0" key={`bg-${activeIndex}`}>
        <div
          className="w-full h-full bg-cover bg-center animate-subtle-zoom animate-fade-in ease-premium"
          style={{
            backgroundImage: `url('${currentItem.imageUrl}')`,
            transform: isPosterExpanded ? 'scale(1.07)' : 'scale(1.05)',
            transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
        {/* Layer 1: Left-to-Right vignette */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent pointer-events-none" />
        {/* Layer 2: Bottom-to-Top fade into surface */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent pointer-events-none" />
        {/* Layer 3: Top-to-Bottom shadow */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Top-Right Floating Score pill */}
      <div className="absolute top-24 md:top-28 right-5 md:right-16 z-20 bg-surface-container/90 backdrop-blur-md border border-outline-variant/30 rounded-full px-3.5 py-1.5 flex items-center gap-1.5 shadow-xl transition-all duration-300 hover:scale-105 hover:border-primary/30">
        <span className="material-symbols-outlined text-primary text-base md:text-lg animate-pulse">star</span>
        <span className="text-on-surface font-bold text-xs md:text-sm font-display tracking-wider">
          {currentItem.rating ? currentItem.rating.toFixed(1) : 'N/A'}{' '}
          <span className="text-on-surface-variant/60 font-body text-[9px] md:text-xs">/10</span>
        </span>
      </div>

      {/* Prev/Next Arrow Navigation */}
      {isCarousel && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-surface-container/80 hover:bg-primary hover:text-on-primary border border-outline-variant/30 hover:border-primary text-on-surface cursor-pointer transition-all duration-300 opacity-60 md:opacity-0 group-hover:opacity-100 flex items-center justify-center scale-90 md:scale-100 shadow-xl"
            title="Previous slide"
          >
            <span className="material-symbols-outlined text-lg md:text-2xl">arrow_back_ios</span>
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-surface-container/80 hover:bg-primary hover:text-on-primary border border-outline-variant/30 hover:border-primary text-on-surface cursor-pointer transition-all duration-300 opacity-60 md:opacity-0 group-hover:opacity-100 flex items-center justify-center scale-90 md:scale-100 shadow-xl"
            title="Next slide"
          >
            <span className="material-symbols-outlined text-lg md:text-2xl">arrow_forward_ios</span>
          </button>
        </>
      )}

      {/* Hero Content Area */}
      <div className="relative z-10 max-w-container mx-auto px-5 md:px-16 w-full h-full flex flex-col justify-end" key={`content-${activeIndex}`}>
        <div className="flex gap-6 md:gap-8 items-end animate-fade-in animate-slide-up duration-500 pb-2">
          {/* Mini Poster Thumbnail */}
          {currentItem.posterPath && (
            <div
              className="hidden sm:block shrink-0 relative"
              style={{ zIndex: isPosterExpanded ? 40 : 10 }}
            >
              <div
                role="button"
                tabIndex={0}
                aria-label="Expand movie poster"
                className="w-28 h-40 md:w-36 md:h-52 rounded-xl overflow-hidden border border-outline-variant/30 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary ease-premium shadow-xl"
                style={{
                  transform: isPosterExpanded
                    ? 'translate(-8px, -24px) scale(1.25)'
                    : 'translate(0, 0) scale(1)',
                  transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 680ms cubic-bezier(0.22, 1, 0.36, 1)',
                  borderRadius: isPosterExpanded ? '10px' : '12px',
                  willChange: 'transform',
                }}
                onMouseEnter={() => {
                  if (!isTouchDevice.current) setIsPosterExpanded(true);
                }}
                onMouseLeave={() => {
                  if (!isTouchDevice.current) setIsPosterExpanded(false);
                }}
                onFocus={() => setIsPosterExpanded(true)}
                onBlur={() => setIsPosterExpanded(false)}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPosterExpanded((prev) => !prev);
                }}
              >
                <img
                  src={currentItem.posterPath}
                  alt={currentItem.title}
                  className="w-full h-full object-cover"
                  loading="eager"
                  draggable={false}
                />
              </div>
            </div>
          )}

          <div
            className="max-w-2xl space-y-3 md:space-y-4 flex-grow ease-premium"
            style={{
              transform: isPosterExpanded ? 'translateX(6px)' : 'translateX(0)',
              transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Badges row */}
            <div className="flex items-center gap-2 flex-wrap">
              {currentItem.badge && (
                <span className="bg-primary/20 text-primary border border-primary/30 px-3 py-1 rounded text-[10px] tracking-widest font-bold font-label-caps uppercase shadow-sm">
                  {currentItem.badge}
                </span>
              )}
              <span className="bg-surface-container-high/80 text-on-surface-variant border border-outline-variant/30 px-2.5 py-1 rounded text-[9px] tracking-widest font-bold uppercase">
                {displayTypeLabel}
              </span>
            </div>

            {/* Title */}
            <h1 className="font-display text-display-sm md:text-display-md lg:text-display-lg text-on-surface leading-none uppercase tracking-wide">
              {currentItem.title}
            </h1>

            {/* Genre Chips */}
            {displayGenres.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {displayGenres.slice(0, 3).map((g, i) => (
                  <React.Fragment key={g.id}>
                    {i > 0 && <span className="text-on-surface-variant/30 text-[10px] select-none">•</span>}
                    <span className="text-[10px] md:text-[11px] text-on-surface-variant font-medium tracking-wider uppercase">
                      {g.name}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* Description */}
            <p className="text-on-surface-variant text-body-sm md:text-body-lg line-clamp-3 max-w-lg leading-relaxed">
              {currentItem.description}
            </p>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 pt-3">
              <GoldButton
                icon="play_arrow"
                onClick={handleTrailerClick}
                className="px-6 py-3 text-sm tracking-widest justify-center shadow-lg"
              >
                PLAY TRAILER
              </GoldButton>

              <GlassButton
                icon={isSaved ? 'check' : 'add'}
                onClick={handleWatchlistToggle}
                className="px-6 py-3 text-sm tracking-widest justify-center"
              >
                {isSaved ? 'IN WATCHLIST' : '+ WATCHLIST'}
              </GlassButton>
            </div>
          </div>
        </div>
      </div>

      {/* Carousel Indicator */}
      {isCarousel && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex gap-1.5 items-center">
          {items.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              title={`Go to slide ${idx + 1}`}
              className="relative h-[3px] rounded-full overflow-hidden cursor-pointer transition-all duration-300 bg-outline-variant/40"
              style={{ width: activeIndex === idx ? 32 : 16 }}
            >
              {activeIndex === idx && !isPaused && (
                <span
                  className="absolute left-0 top-0 h-full bg-primary rounded-full"
                  style={{
                    animation: 'hero-progress 7s linear forwards',
                  }}
                />
              )}
              {activeIndex === idx && isPaused && (
                <span className="absolute left-0 top-0 h-full w-full bg-primary/70 rounded-full" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Trailer Modal */}
      {activeVideoKey && (
        <TrailerModal videoKey={activeVideoKey} onClose={() => setActiveVideoKey(null)} />
      )}
    </header>
  );
};

export default HeroBanner;
