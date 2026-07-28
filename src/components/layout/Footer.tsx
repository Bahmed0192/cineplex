import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer
      className="w-full max-w-container mx-auto px-5 md:px-16 py-12 flex flex-col items-center gap-8 border-t border-outline-variant/30 bg-surface-container-low mb-20 md:mb-0"
    >
      <div className="flex flex-col md:flex-row justify-between w-full items-center gap-8">
        {/* Brand */}
        <div className="flex flex-col gap-3 items-center md:items-start">
          <span className="font-display text-display-sm text-primary uppercase tracking-widest">Cineplex</span>
          <p className="font-body-sm text-body-sm text-on-surface-variant text-center md:text-left max-w-xs leading-relaxed">
            Elevating your cinematic experience with curated high-definition content from around the globe.
          </p>
        </div>

        {/* Links */}
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-3">
          <Link to="/movies"   className="text-xs text-on-surface-variant hover:text-primary transition-colors uppercase tracking-wider font-medium">Movies</Link>
          <Link to="/series"   className="text-xs text-on-surface-variant hover:text-primary transition-colors uppercase tracking-wider font-medium">Series</Link>
          <Link to="/anime"    className="text-xs text-on-surface-variant hover:text-primary transition-colors uppercase tracking-wider font-medium">Anime</Link>
          <Link to="/discover" className="text-xs text-on-surface-variant hover:text-primary transition-colors uppercase tracking-wider font-medium">Discover</Link>
          <Link to="/reviews"  className="text-xs text-on-surface-variant hover:text-primary transition-colors uppercase tracking-wider font-medium">Reviews</Link>
          <Link to="/blog"     className="text-xs text-on-surface-variant hover:text-primary transition-colors uppercase tracking-wider font-medium">Blog</Link>
        </div>

        {/* Social icons */}
        <div className="flex gap-3">
          {(['face_nod', 'camera', 'mail'] as const).map((icon) => (
            <button
              key={icon}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-surface-container border border-outline-variant/40 text-on-surface-variant hover:border-primary/40 hover:text-primary transition-all duration-200"
            >
              <span className="material-symbols-outlined text-xl">{icon}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom row */}
      <div className="pt-6 border-t border-outline-variant/20 w-full flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-on-surface-variant/60">© 2024 Cineplex. All rights reserved.</p>
        <a
          href="https://www.themoviedb.org"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 opacity-60 hover:opacity-100 transition-opacity"
          title="Movie and TV data provided by TMDB"
        >
          <img
            src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
            alt="Powered by TMDB"
            className="h-4"
          />
        </a>
      </div>
    </footer>
  );
};

export default Footer;
