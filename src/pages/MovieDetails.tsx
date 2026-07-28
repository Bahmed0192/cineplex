import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useMovieDetails } from '@/hooks/useTMDB';
import getImageUrl from '@/utils/getImageUrl';
import { mergeRecommendations } from '@/utils/tmdbHelpers';
import HeroBanner from '@/components/sections/HeroBanner';
import CastRow from '@/components/sections/CastRow';
import MovieCard from '@/components/cards/MovieCard';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import EmptyState from '@/components/states/EmptyState';
import TrailerModal from '@/components/ui/TrailerModal';
import { useAuthStore } from '@/store/authStore';
import GoldButton from '@/components/ui/GoldButton';
import CommunityReviewModal from '@/components/ui/CommunityReviewModal';
import Breadcrumbs from '@/components/ui/Breadcrumbs';

// ── Inline subcomponent: Crew Row ─────────────────────────────────────────────
interface CrewMember { id: number; name: string; job: string; }
const CrewRow: React.FC<{ crew: CrewMember[] }> = ({ crew }) => {
  if (!crew || crew.length === 0) return null;
  const PRIORITY_JOBS = ['Director', 'Screenplay', 'Story', 'Writer', 'Producer', 'Executive Producer'];
  const filtered = crew
    .filter((c) => PRIORITY_JOBS.includes(c.job))
    .reduce<{ job: string; names: string[] }[]>((acc, c) => {
      const ex = acc.find((a) => a.job === c.job);
      if (ex) { ex.names.push(c.name); }
      else { acc.push({ job: c.job, names: [c.name] }); }
      return acc;
    }, [])
    .sort((a, b) => PRIORITY_JOBS.indexOf(a.job) - PRIORITY_JOBS.indexOf(b.job))
    .slice(0, 4);
  if (!filtered.length) return null;
  return (
    <section className="space-y-3">
      <h2 className="font-display text-heading-md text-primary tracking-widest uppercase">Crew</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {filtered.map(({ job, names }) => (
          <div key={job} className="glass-card rounded-xl p-3 border border-white/8 space-y-1">
            <span className="text-[9px] text-primary font-bold uppercase tracking-widest font-label-caps block">{job}</span>
            {names.slice(0, 2).map((n) => (
              <span key={n} className="text-white text-xs font-semibold block leading-tight">{n}</span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
};

// ── Inline subcomponent: Keywords Chip Row ────────────────────────────────────
const KeywordsRow: React.FC<{ keywords: { id: number; name: string }[] }> = ({ keywords }) => {
  if (!keywords || keywords.length === 0) return null;
  return (
    <section className="space-y-3">
      <h2 className="font-display text-heading-md text-primary tracking-widest uppercase">Keywords</h2>
      <div className="flex flex-wrap gap-2">
        {keywords.slice(0, 12).map((kw) => (
          <span
            key={kw.id}
            className="glass-card px-3 py-1 rounded-full text-xs text-on-surface-variant border border-white/8 hover:border-primary/30 hover:text-white transition-colors duration-200"
          >
            {kw.name}
          </span>
        ))}
      </div>
    </section>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
export const MovieDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: movie, isLoading, isError } = useMovieDetails(id);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (isLoading) {
    return (
      <div className="space-y-12 py-12">
        <LoadingSkeleton type="hero" />
        <div className="max-w-container mx-auto px-5 md:px-16">
          <LoadingSkeleton type="text" />
        </div>
      </div>
    );
  }

  if (isError || !movie) {
    return (
      <div className="py-20">
        <EmptyState
          icon="movie_filter"
          title="Movie Not Found"
          description="The film you are searching for does not exist in our catalog."
          actionLabel="Go to Movies"
          onAction={() => navigate('/movies')}
        />
      </div>
    );
  }

  const videos = movie.videos?.results || [];
  const trailer =
    videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.name.toLowerCase().includes('official')) ||
    videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
    videos.find((v) => v.site === 'YouTube' && v.type === 'Teaser');

  // De-duplicate tagline from overview
  let cleanOverview = movie.overview || '';
  if (movie.tagline && cleanOverview.toLowerCase().startsWith(movie.tagline.toLowerCase())) {
    cleanOverview = cleanOverview.slice(movie.tagline.length).trim();
    if (/^[!.,;:?"'-]/.test(cleanOverview)) cleanOverview = cleanOverview.slice(1).trim();
  }

  const cast = movie.credits?.cast?.slice(0, 12) || [];
  const crew = movie.credits?.crew || [];
  const keywords = movie.keywords?.keywords || [];

  let relatedMoviesList = mergeRecommendations(
    movie.similar?.results,
    movie.recommendations?.results,
    12
  );
  const isAnime = movie.genres?.some((g) => g.id === 16) && movie.original_language === 'ja';
  if (isAnime) {
    relatedMoviesList = [...relatedMoviesList].sort((a, b) => {
      const aAnim = a.genre_ids?.includes(16) ? 1 : 0;
      const bAnim = b.genre_ids?.includes(16) ? 1 : 0;
      return bAnim - aAnim;
    });
  }
  const relatedMovies = relatedMoviesList.slice(0, 6);

  const runtime = movie.runtime
    ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
    : 'N/A';

  const genres = movie.genres?.map((g) => g.name).join(', ') || 'Movie';

  // Director shortcut for sidebar
  const director = crew.find((c) => c.job === 'Director');

  const statFields = [
    { label: 'Release Date', value: movie.release_date || 'N/A', icon: 'calendar_today' },
    { label: 'Runtime', value: runtime, icon: 'timer' },
    { label: 'Language', value: movie.original_language?.toUpperCase() || 'N/A', icon: 'language' },
    { label: 'Rating', value: `${movie.vote_average?.toFixed(1)} / 10`, icon: 'star' },
    { label: 'Budget', value: movie.budget ? `$${(movie.budget / 1_000_000).toFixed(0)}M` : 'N/A', icon: 'payments' },
    { label: 'Revenue', value: movie.revenue ? `$${(movie.revenue / 1_000_000).toFixed(0)}M` : 'N/A', icon: 'trending_up' },
    ...(director ? [{ label: 'Director', value: director.name, icon: 'movie_creation' }] : []),
  ];

  return (
    <>
      {trailerOpen && trailer && (
        <TrailerModal videoKey={trailer.key} onClose={() => setTrailerOpen(false)} />
      )}

      <div className="space-y-0 pb-32">
        {/* Breadcrumbs */}
        <div className="pt-4 pb-2 bg-gradient-to-b from-[#0A0F1E] to-transparent">
          <Breadcrumbs customTitle={movie.title} />
        </div>

        {/* Hero Header */}
        <HeroBanner
          id={String(movie.id)}
          title={movie.title}
          description={cleanOverview}
          rating={movie.vote_average}
          imageUrl={getImageUrl(movie.backdrop_path || movie.poster_path, 'w1280')}
          genre={genres}
          type="movie"
          badge="NOW PLAYING"
          onTrailerClick={trailer ? () => setTrailerOpen(true) : undefined}
        />

        {/* Main Layout Grid */}
        <div className="mt-12 max-w-container mx-auto px-5 md:px-16 grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-10">
            {/* Tagline */}
            {movie.tagline && (
              <p className="text-primary font-display text-display-sm italic">"{movie.tagline}"</p>
            )}

            {/* Synopsis */}
            <section className="space-y-4">
              <h2 className="font-display text-heading-md text-primary tracking-widest uppercase">Synopsis</h2>
              <p className="text-on-surface-variant font-body-lg text-base md:text-lg leading-relaxed">
                {cleanOverview}
              </p>
            </section>

            {/* Genres */}
            {movie.genres && movie.genres.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-display text-heading-md text-primary tracking-widest uppercase">Genres</h2>
                <div className="flex flex-wrap gap-2">
                  {movie.genres.map((g) => (
                    <span key={g.id} className="glass-card px-3 py-1 rounded-full text-xs text-on-surface-variant border border-white/8">
                      {g.name}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Crew */}
            <CrewRow crew={crew} />

            {/* Cast */}
            <CastRow cast={cast} />

            {/* Keywords */}
            <KeywordsRow keywords={keywords} />

            {/* Trailer inline */}
            <section className="space-y-4">
              <div className="space-y-1">
                <h2 className="font-display text-heading-md text-primary tracking-widest uppercase">Official Video Preview</h2>
                <p className="text-xs text-on-surface-variant/70">Click the thumbnail below to launch the video player.</p>
              </div>
              {trailer ? (
                <div
                  className="relative w-full aspect-video rounded-xl overflow-hidden border border-white/10 cursor-pointer group"
                  onClick={() => setTrailerOpen(true)}
                >
                  <img
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-premium"
                    src={getImageUrl(movie.backdrop_path, 'w1280')}
                    alt="Trailer thumbnail"
                  />
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 ease-premium shadow-2xl">
                      <span className="material-symbols-outlined text-on-primary text-4xl ml-1">play_arrow</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="glass-card rounded-xl p-8 text-center text-on-surface-variant text-sm border border-white/5">
                  <span className="material-symbols-outlined text-3xl mb-2 block">videocam_off</span>
                  Trailer not available for this title.
                </div>
              )}
            </section>
          </div>

          {/* Right Column (Sidebar) */}
          <div className="space-y-6">
            {/* Poster — animated shimmer border */}
            <div className="relative group rounded-xl p-[2px] bg-gradient-to-b from-primary/40 via-primary/25 to-white/10 shadow-[0_6px_36px_rgba(0,0,0,0.6),0_0_12px_rgba(212,175,55,0.10)] hover:shadow-[0_12px_56px_rgba(0,0,0,0.75),0_0_32px_rgba(212,175,55,0.30)] transition-all duration-700 ease-out hover:-translate-y-1">
              <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-[900ms] ease-in-out" />
              </div>
              <div className="rounded-[10px] overflow-hidden">
                <img
                  src={getImageUrl(movie.poster_path, 'w500')}
                  alt={movie.title}
                  className="w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </div>
            </div>

            {/* Quick Stats */}
            <div>
              <h2 className="font-display text-heading-md text-primary tracking-widest uppercase mb-3">Quick Stats</h2>
              <div className="glass-card rounded-xl border border-white/8 divide-y divide-white/5 overflow-hidden">
                {statFields.map((stat) => (
                  <div key={stat.label} className="flex justify-between items-center px-5 py-3.5 hover:bg-white/3 transition-colors">
                    <div className="flex items-center gap-2.5">
                      <span className="material-symbols-outlined text-primary/70 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>{stat.icon}</span>
                      <span className="text-on-surface-variant font-body-sm text-sm">{stat.label}</span>
                    </div>
                    <span className="text-white font-title-md text-sm font-semibold text-right max-w-[55%] truncate">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {isAuthenticated ? (
              <GoldButton
                onClick={() => setReviewModalOpen(true)}
                className="w-full justify-center"
                icon="rate_review"
              >
                WRITE A REVIEW
              </GoldButton>
            ) : (
              <p className="text-[10px] text-center text-on-surface-variant/60 uppercase tracking-wider">
                Log in to write a review
              </p>
            )}

            <Link to="/reviews" className="block text-xs text-center text-primary font-label-caps hover:underline">
              VIEW COMMUNITY REVIEWS
            </Link>
          </div>
        </div>

        {/* Related / Similar (Full Width at Bottom) */}
        {relatedMovies.length > 0 && (
          <section className="mt-16 max-w-container mx-auto px-5 md:px-16 space-y-6">
            <h2 className="font-display text-heading-md text-primary tracking-widest uppercase">You May Also Like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {relatedMovies.map((m) => (
                <MovieCard
                  key={m.id}
                  id={String(m.id)}
                  title={m.title}
                  posterUrl={getImageUrl(m.poster_path)}
                  rating={m.vote_average}
                  genre="Movie"
                  year={m.release_date?.slice(0, 4)}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <CommunityReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        tmdbId={String(movie.id)}
        mediaType="movie"
        title={movie.title}
        onSuccess={() => {}}
      />
    </>
  );
};
export default MovieDetails;
