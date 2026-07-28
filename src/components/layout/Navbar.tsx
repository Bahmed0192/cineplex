import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useSearchStore } from '@/store/searchStore';
import { useUIStore } from '@/store/uiStore';
import { useWatchlistStore } from '@/store/watchlistStore';
import { useThemeStore } from '@/store/themeStore';
import { useSearchMulti } from '@/hooks/useTMDB';
import getImageUrl from '@/utils/getImageUrl';

export const Navbar: React.FC = () => {
  const { user } = useAuthStore();
  const { query, setQuery } = useSearchStore();
  const { toggleMobileMenu, showToast } = useUIStore();
  const watchlistItems = useWatchlistStore((state) => state.items);
  const themeMode = useThemeStore((state) => state.themeMode);
  const effectiveTheme = useThemeStore((state) => state.effectiveTheme);
  const setThemeMode = useThemeStore((state) => state.setThemeMode);
  const navigate = useNavigate();
  const location = useLocation();

  const handleQuickThemeToggle = () => {
    const nextMode = effectiveTheme === 'dark' ? 'light' : 'dark';
    setThemeMode(nextMode);
    showToast(`${nextMode === 'dark' ? 'Dark' : 'Light'} Mode enabled`, 'info');
  };

  const [localQuery, setLocalQuery] = useState(query);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isScrolled, setIsScrolled] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Shrink-on-scroll listener
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keep local query updated if global query changes
  useEffect(() => {
    setLocalQuery(query);
  }, [query]);

  // Debounce the local search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(localQuery);
    }, 350);

    return () => {
      clearTimeout(handler);
    };
  }, [localQuery]);

  // Fetch live autocomplete suggestions
  const { data: suggestionsData, isLoading } = useSearchMulti(
    debouncedQuery,
    isOpen && debouncedQuery.trim().length > 0
  );

  const suggestions = (suggestionsData?.results || [])
    .filter((item: any) => item.media_type === 'movie' || item.media_type === 'tv' || item.media_type === 'person')
    .slice(0, 5);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown on route location change
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  // Reset highlighted keyboard index when suggestions change
  useEffect(() => {
    setHighlightedIndex(-1);
  }, [suggestions]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsOpen(false);
    setQuery(localQuery);
    navigate(`/search`);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalQuery(e.target.value);
    setIsOpen(true);
  };

  const navigateForSuggestion = (item: any) => {
    setIsOpen(false);
    if (item.media_type === 'movie') {
      navigate(`/movies/${item.id}`);
    } else if (item.media_type === 'tv') {
      navigate(`/series/${item.id}`);
    } else if (item.media_type === 'person') {
      navigate(`/actor/${item.id}`);
    }
  };

  const handleSeeAll = () => {
    setIsOpen(false);
    setQuery(localQuery);
    navigate('/search');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || (suggestions.length === 0 && !isLoading)) return;

    const totalRows = suggestions.length + 1; // +1 for the "See all results" row

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < totalRows - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : totalRows - 1));
    } else if (e.key === 'Enter') {
      if (highlightedIndex >= 0 && highlightedIndex < suggestions.length) {
        e.preventDefault();
        navigateForSuggestion(suggestions[highlightedIndex]);
      } else if (highlightedIndex === suggestions.length) {
        e.preventDefault();
        handleSeeAll();
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/movies', label: 'Movies' },
    { path: '/series', label: 'Series' },
    { path: '/anime', label: 'Anime' },
    { path: '/discover', label: 'Discover' },
    { path: '/reviews', label: 'Reviews' },
    { path: '/blog', label: 'Blogs' },
  ];

  return (
    <>
      {/* Mobile Top Header */}
      <header className="fixed top-0 w-full z-50 bg-surface/85 backdrop-blur-xl border-b border-outline-variant/30 shadow-lg flex items-center justify-between px-5 h-16 md:hidden">
        <div className="flex items-center">
          <button onClick={() => toggleMobileMenu(true)} className="flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-2xl mr-4 hover:opacity-80 transition-opacity">menu</span>
          </button>
          <Link to="/" className="font-display text-display-sm tracking-widest text-primary uppercase">CINEPLEX</Link>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleQuickThemeToggle}
            className="p-1.5 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container-high/50 transition-all duration-300 flex items-center justify-center"
            title={`Switch to ${effectiveTheme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle Theme"
          >
            <span className="material-symbols-outlined text-xl transition-transform duration-300 hover:rotate-45">
              {effectiveTheme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
          <Link to="/profile" className="w-8 h-8 rounded-full overflow-hidden border border-primary/30 scale-105 transition-transform duration-300">
            <img alt="User profile avatar" className="w-full h-full object-cover" src={user?.avatarUrl || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg'} />
          </Link>
        </div>
      </header>

      {/* Desktop Floating Navbar */}
      <nav className={`sticky z-50 hidden md:flex justify-between items-center transition-all duration-500 ease-out mx-auto max-w-container ${
        isScrolled
          ? 'top-4 py-2 px-6 w-[90%] bg-surface/90 border-primary/20 shadow-2xl backdrop-blur-2xl'
          : 'top-6 py-3.5 px-8 w-[95%] bg-surface/80 border-outline-variant/30 shadow-xl backdrop-blur-xl'
      } rounded-full mt-6 border`}>
        <div className="flex items-center gap-8">
          <Link to="/" className="font-display text-display-sm tracking-widest text-primary uppercase">CINEPLEX</Link>
          <div className="flex gap-6">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `font-body-lg text-body-lg pb-1.5 relative transition-all duration-300 ${
                    isActive
                      ? 'text-primary font-semibold'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-primary rounded-full shadow-[0_0_8px_#D4AF37] animate-pulse" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative hidden lg:block" ref={containerRef} onKeyDown={handleKeyDown}>
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={localQuery}
                onChange={handleSearchChange}
                onFocus={() => setIsOpen(true)}
                className="bg-surface-container-low border border-outline-variant/40 rounded-full px-6 py-2 w-64 focus:border-primary-container focus:ring-0 text-body-sm text-on-surface transition-all outline-none"
                placeholder="Search movies..."
              />
              <button type="submit" className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition flex items-center justify-center">
                <span className="material-symbols-outlined">search</span>
              </button>
            </form>

            {/* Live Autocomplete Dropdown */}
            {isOpen && localQuery.trim().length > 0 && (
              <div className="absolute top-full right-0 mt-3 w-80 bg-surface-container/95 backdrop-blur-xl border border-outline-variant/30 rounded-2xl shadow-2xl overflow-hidden z-50 p-1.5 divide-y divide-outline-variant/20 animate-fade-in">
                {isLoading ? (
                  <div className="p-2 space-y-3">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="flex items-center gap-3 animate-pulse">
                        <div className="w-8 h-11 bg-surface-container-high rounded" />
                        <div className="flex-grow space-y-1.5">
                          <div className="h-3 bg-surface-container-high rounded w-2/3" />
                          <div className="h-2 bg-surface-container-high rounded w-1/3" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : suggestions.length === 0 ? (
                  <div className="p-4 text-center text-xs text-on-surface-variant flex flex-col items-center gap-1">
                    <span className="material-symbols-outlined text-lg">videocam_off</span>
                    <span>No matches for "{localQuery}"</span>
                  </div>
                ) : (
                  <div className="py-1">
                    {suggestions.map((item: any, index: number) => {
                      const imagePath = item.media_type === 'person' ? item.profile_path : item.poster_path;
                      const titleText = item.media_type === 'person' ? item.name : (item.title || item.name);
                      const releaseDate = item.media_type === 'movie' ? item.release_date : (item.media_type === 'tv' ? item.first_air_date : null);
                      const yearStr = releaseDate ? releaseDate.slice(0, 4) : '';
                      
                      let typeLabel = 'Movie';
                      let badgeClass = 'bg-primary/20 text-primary border border-primary/30';
                      
                      if (item.media_type === 'tv') {
                        const isAnime = item.genre_ids?.includes(16) && (item.origin_country?.includes('JP') || item.original_language === 'ja');
                        typeLabel = isAnime ? 'Anime' : 'Series';
                        badgeClass = isAnime 
                          ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                          : 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
                      } else if (item.media_type === 'person') {
                        typeLabel = 'Person';
                        badgeClass = 'bg-green-500/20 text-green-400 border border-green-500/30';
                      }

                      return (
                        <div
                          key={item.id}
                          onMouseDown={() => navigateForSuggestion(item)}
                          onMouseEnter={() => setHighlightedIndex(index)}
                          className={`flex items-center gap-3 p-2 rounded-xl transition duration-200 cursor-pointer ${
                            highlightedIndex === index ? 'bg-surface-container-high' : 'hover:bg-surface-container-low'
                          }`}
                        >
                          <img
                            src={getImageUrl(imagePath, 'w500')}
                            alt={titleText}
                            className="w-8 h-11 object-cover rounded border border-outline-variant/30 bg-surface-container-high flex-shrink-0"
                          />
                          <div className="flex-grow min-w-0">
                            <h4 className="text-on-surface text-xs font-semibold truncate leading-tight">
                              {titleText}
                            </h4>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded tracking-wide uppercase ${badgeClass}`}>
                                {typeLabel}
                              </span>
                              {yearStr && (
                                <>
                                  <span className="w-1 h-1 bg-outline-variant/50 rounded-full" />
                                  <span className="text-[10px] text-on-surface-variant font-medium">
                                    {yearStr}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div
                  onMouseDown={handleSeeAll}
                  className={`flex items-center justify-between p-2.5 rounded-b-xl cursor-pointer text-xs font-semibold text-primary transition duration-200 border-t border-outline-variant/20 ${
                    highlightedIndex === suggestions.length ? 'bg-surface-container-high' : 'hover:bg-surface-container-low'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm">search</span>
                    <span>See all results for "{localQuery}"</span>
                  </div>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </div>
              </div>
            )}
          </div>
          
          <Link to="/watchlist" className="p-2 hover:bg-surface-container-high/50 rounded-full transition text-on-surface-variant hover:text-primary flex items-center justify-center relative">
            <span className="material-symbols-outlined">bookmark</span>
            {watchlistItems.length > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-primary text-on-primary text-[9px] font-bold rounded-full flex items-center justify-center border border-background shadow-lg scale-90">
                {watchlistItems.length}
              </span>
            )}
          </Link>
          
          <button
            onClick={handleQuickThemeToggle}
            className="p-2.5 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container-high/50 transition-all duration-300 flex items-center justify-center border border-outline-variant/30 hover:border-primary/30 group"
            title={`Switch to ${effectiveTheme === 'dark' ? 'Light' : 'Dark'} Mode (Active: ${themeMode})`}
            aria-label="Toggle Theme"
          >
            <span className="material-symbols-outlined text-lg transition-transform duration-300 group-hover:rotate-45">
              {effectiveTheme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <Link to="/profile" className="w-10 h-10 rounded-full overflow-hidden border border-primary/30 hover:border-primary transition-colors flex items-center justify-center">
            <img alt="User profile avatar" className="w-full h-full object-cover" src={user?.avatarUrl || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg'} />
          </Link>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
