import React from 'react';
import { Outlet } from 'react-router-dom';

const CINEMATIC_QUOTES = [
  { text: "Cinema is a mirror by which we often see ourselves.", author: "Martin Scorsese" },
  { text: "Every great film should seem new every time you see it.", author: "Roger Ebert" },
  { text: "Movies touch our hearts, awaken our vision, and change the way we see things.", author: "James Cameron" },
  { text: "The camera is much more than a recording apparatus.", author: "Orson Welles" },
];

const quote = CINEMATIC_QUOTES[Math.floor(Math.random() * CINEMATIC_QUOTES.length)];

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-on-surface flex">
      {/* Left: Cinematic Backdrop (desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col items-center justify-end p-12 bg-black">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80')`,
          }}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />

        {/* Brand mark */}
        <div className="absolute top-10 left-12 z-10">
          <span className="font-display text-display-sm text-primary uppercase tracking-widest">CINEPLEX</span>
          <p className="text-on-surface-variant text-xs mt-1 uppercase tracking-widest font-semibold">
            Your Premium Cinema Feed
          </p>
        </div>

        {/* Feature highlight icons */}
        <div className="absolute top-1/2 -translate-y-1/2 left-12 z-10 space-y-5">
          {[
            { icon: 'movie', label: 'Thousands of Films & Series' },
            { icon: 'rate_review', label: 'Certified Critic Reviews' },
            { icon: 'bookmarks', label: 'Personal Watchlist' },
            { icon: 'explore', label: 'Curated Discover Collections' },
          ].map((f) => (
            <div key={f.icon} className="flex items-center gap-3">
              <span className="material-symbols-outlined text-primary text-base">{f.icon}</span>
              <span className="text-white text-xs font-semibold tracking-wide opacity-80">{f.label}</span>
            </div>
          ))}
        </div>

        {/* Cinematic quote at bottom */}
        <blockquote className="relative z-10 text-center max-w-xs">
          <p className="text-white/70 text-sm italic leading-relaxed mb-3">
            "{quote.text}"
          </p>
          <footer className="text-primary/70 text-xs font-semibold uppercase tracking-wider">
            — {quote.author}
          </footer>
        </blockquote>
      </div>

      {/* Right: Auth Card */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 relative overflow-hidden">
        {/* Mobile-only subtle background image */}
        <div
          className="lg:hidden absolute inset-0 bg-cover bg-center opacity-10"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80')`,
          }}
        />

        <div className="w-full max-w-md relative z-10">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
