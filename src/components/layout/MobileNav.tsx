import React from 'react';
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', icon: 'home', label: 'Home' },
  { to: '/discover', icon: 'explore', label: 'Discover' },
  { to: '/anime', icon: 'auto_awesome', label: 'Anime' },
  { to: '/search', icon: 'search', label: 'Search' },
  { to: '/watchlist', icon: 'bookmark', label: 'My List' },
  { to: '/profile', icon: 'person', label: 'Profile' },
];

export const MobileNav: React.FC = () => {
  return (
    <nav
      className="fixed bottom-0 left-0 w-full z-50 bg-surface-container/85 backdrop-blur-2xl border-t border-outline-variant/20 shadow-[0_-4px_24px_rgba(0,0,0,0.15)] flex justify-around items-stretch md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {NAV_ITEMS.map(({ to, icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 py-3 px-2 flex-1 min-w-0 transition-colors duration-200 relative ${
              isActive ? 'text-primary' : 'text-on-surface-variant/70 hover:text-on-surface'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {/* Active top bar indicator */}
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] bg-primary rounded-full" />
              )}
              <span
                className="material-symbols-outlined text-[22px] leading-none"
                style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
              >
                {icon}
              </span>
              <span className="text-[10px] font-medium tracking-wide truncate w-full text-center">{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};

export default MobileNav;
