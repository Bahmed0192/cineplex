import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUIStore } from '@/store/uiStore';

export const MobileMenu: React.FC = () => {
  const { mobileMenuOpen, toggleMobileMenu } = useUIStore();
  const navigate = useNavigate();

  if (!mobileMenuOpen) return null;

  const links = [
    { path: '/', label: 'Home', icon: 'home' },
    { path: '/movies', label: 'Movies', icon: 'movie' },
    { path: '/series', label: 'Series', icon: 'tv' },
    { path: '/anime', label: 'Anime', icon: 'auto_awesome' },
    { path: '/discover', label: 'Discover', icon: 'explore' },
    { path: '/reviews', label: 'Reviews', icon: 'rate_review' },
    { path: '/blog', label: 'Blogs', icon: 'article' },
    { path: '/watchlist', label: 'My Watchlist', icon: 'bookmark' },
    { path: '/profile', label: 'Profile', icon: 'person' },
  ];

  const handleLinkClick = (path: string) => {
    toggleMobileMenu(false);
    navigate(path);
  };

  return (
    <div className="fixed inset-0 z-50 flex md:hidden">
      {/* Backdrop overlay */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => toggleMobileMenu(false)} />
      
      {/* Side menu content */}
      <div className="relative flex flex-col w-4/5 max-w-sm h-full bg-surface-container-highest border-r border-outline-variant/30 p-6 shadow-2xl transition-all duration-300">
        <div className="flex items-center justify-between mb-8">
          <span className="font-display text-display-sm tracking-widest text-primary uppercase">CINEPLEX</span>
          <button onClick={() => toggleMobileMenu(false)} className="flex items-center justify-center p-2 rounded-full hover:bg-surface-container-high/60 text-on-surface">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        
        <nav className="flex flex-col gap-4 flex-grow">
          {links.map((link) => (
            <button
              key={link.path}
              onClick={() => handleLinkClick(link.path)}
              className="flex items-center gap-4 text-left font-body-lg text-lg text-on-surface-variant hover:text-on-surface px-4 py-3 rounded-xl hover:bg-surface-container-high/60 transition"
            >
              <span className="material-symbols-outlined text-primary">{link.icon}</span>
              {link.label}
            </button>
          ))}
        </nav>
        
        <div className="pt-6 border-t border-outline-variant/20 text-center">
          <p className="text-xs text-on-surface-variant/40">© 2024 Cineplex. Cinematic Excellence.</p>
        </div>
      </div>
    </div>
  );
};
export default MobileMenu;
