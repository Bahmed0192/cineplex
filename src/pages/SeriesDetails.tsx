import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSeriesDetails, useSeriesSeasonDetails } from '@/hooks/useTMDB';
import getImageUrl from '@/utils/getImageUrl';
import { mergeRecommendations } from '@/utils/tmdbHelpers';
import HeroBanner from '@/components/sections/HeroBanner';
import CastRow from '@/components/sections/CastRow';
import SeriesCard from '@/components/cards/SeriesCard';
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
  const PRIORITY_JOBS = ['Director', 'Series Director', 'Screenplay', 'Creator', 'Writer', 'Producer', 'Executive Producer'];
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

// ── Inline subcomponent: Keywords Row ────────────────────────────────────────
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

export const SeriesDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: series, isLoading, isError } = useSeriesDetails(id);
  const [activeSeason, setActiveSeason] = useState<number | undefined>(undefined);
  const [selectedVideoKey, setSelectedVideoKey] = useState<string | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [showAllEpisodes, setShowAllEpisodes] = useState(false);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Set default active season once series data loads
  useEffect(() => {
    if (series?.seasons && series.seasons.length > 0) {
      const firstSeason = series.seasons.find((s) => s.season_number === 1) || series.seasons[0];
      setActiveSeason(firstSeason.season_number);
      setShowAllEpisodes(false); // collapse on series change
    }
  }, [series]);

  // Query season-level details (episodes)
  const { data: seasonDetails, isLoading: seasonLoading } = useSeriesSeasonDetails(
    series?.id,
    activeSeason
  );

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

  if (isError || !series) {
    return (
      <div className="py-20">
        <EmptyState
          icon="tv_off"
          title="Series Not Found"
          description="The series you are searching for does not exist in our catalog."
          actionLabel="Go to Series"
          onAction={() => navigate('/series')}
        />
      </div>
    );
  }

  // Videos & Trailer Heuristics
  const videos = series.videos?.results || [];
  
  // Prioritize active season trailer if selected
  const activeSeasonTrailer = activeSeason !== undefined
    ? videos.find(
        (v) =>
          v.site === 'YouTube' &&
          v.type === 'Trailer' &&
          (v.name.toLowerCase().includes(`season ${activeSeason}`) ||
            v.name.toLowerCase().includes(`s${activeSeason}`))
      )
    : null;

  const officialTrailer =
    activeSeasonTrailer ||
    videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.name.toLowerCase().includes('official')) ||
    videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
    videos.find((v) => v.site === 'YouTube' && v.type === 'Teaser');

  const otherVideos = videos.filter((v) => v.site === 'YouTube' && v.id !== officialTrailer?.id).slice(0, 4);

  // De-duplicate tagline from overview if TMDB includes it at the start
  let cleanOverview = series.overview || '';
  if (series.tagline && cleanOverview.toLowerCase().startsWith(series.tagline.toLowerCase())) {
    cleanOverview = cleanOverview.slice(series.tagline.length).trim();
    if (/^[!.,;:?"'-]/.test(cleanOverview)) {
      cleanOverview = cleanOverview.slice(1).trim();
    }
  }

  const cast = series.credits?.cast?.slice(0, 12) || [];
  const crew = series.credits?.crew || [];
  const keywords = series.keywords?.results || [];

  const combinedRelated = mergeRecommendations(
    series.similar?.results,
    series.recommendations?.results,
    12
  );

  // Custom detection heuristics: Animation (16) and Original language Japanese (ja)
  const isAnime = series.genres?.some((g: any) => g.id === 16) && (series.origin_country?.includes('JP') || series.original_language === 'ja');

  let relatedSeriesList = combinedRelated;
  if (isAnime) {
    relatedSeriesList = [...combinedRelated].sort((a, b) => {
      const aAnim = a.genre_ids?.includes(16) ? 1 : 0;
      const bAnim = b.genre_ids?.includes(16) ? 1 : 0;
      return bAnim - aAnim;
    });
  }
  const relatedSeries = relatedSeriesList.slice(0, 6);

  // Next episode banner data
  const nextEp = series.next_episode_to_air;

  const statFields = [
    { label: 'First Air Date', value: series.first_air_date || 'N/A', icon: 'calendar_today' },
    { label: 'Seasons', value: String(series.number_of_seasons ?? 'N/A'), icon: 'layers' },
    { label: 'Episodes', value: String(series.number_of_episodes ?? 'N/A'), icon: 'list' },
    { label: 'Rating', value: `${series.vote_average?.toFixed(1)} / 10`, icon: 'star' },
    { label: 'Network', value: series.networks?.[0]?.name || 'N/A', icon: 'live_tv' },
    { label: 'Status', value: series.status || 'N/A', icon: 'radio_button_checked' },
  ];

  const genres = series.genres?.map((g: any) => g.name).join(', ') || 'Series';

  return (
    <>
      {selectedVideoKey && (
        <TrailerModal videoKey={selectedVideoKey} onClose={() => setSelectedVideoKey(null)} />
      )}

      <div className="space-y-0 pb-32">
        {/* Breadcrumbs */}
        <div className="pt-4 pb-2 bg-gradient-to-b from-[#0A0F1E] to-transparent">
          <Breadcrumbs customTitle={series.name} />
        </div>

        {/* Hero Header */}
        <HeroBanner
          id={String(series.id)}
          title={series.name}
          description={cleanOverview}
          rating={series.vote_average}
          imageUrl={getImageUrl(series.backdrop_path || series.poster_path, 'w1280')}
          posterPath={getImageUrl(series.poster_path, 'w500')}
          genres={series.genres}
          genre={genres}
          type="series"
          badge={isAnime ? 'CURATED ANIME' : 'POPULAR SERIES'}
          onTrailerClick={officialTrailer ? () => setSelectedVideoKey(officialTrailer.key) : undefined}
        />

        {/* Next Episode Banner */}
        {nextEp && (
          <div className="max-w-container mx-auto px-5 md:px-16 mt-8">
            <div className="flex items-center gap-4 glass-card rounded-2xl border border-primary/20 px-5 py-4 bg-primary/5">
              <span className="material-symbols-outlined text-primary text-2xl flex-shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>upcoming</span>
              <div className="min-w-0 flex-grow">
                <span className="text-[10px] text-primary font-bold uppercase tracking-widest font-label-caps">Next Episode</span>
                <h4 className="text-white text-sm font-semibold truncate mt-0.5">
                  S{String(nextEp.season_number).padStart(2,'0')}E{String(nextEp.episode_number).padStart(2,'0')} — {nextEp.name}
                </h4>
                <p className="text-on-surface-variant/70 text-xs mt-0.5">{nextEp.air_date || 'Air date TBA'}</p>
              </div>
              {nextEp.still_path && (
                <img
                  src={getImageUrl(nextEp.still_path, 'w500')}
                  alt={nextEp.name}
                  className="w-24 h-14 rounded-lg object-cover border border-white/10 flex-shrink-0 hidden sm:block"
                />
              )}
            </div>
          </div>
        )}

        {/* Main Grid */}
        <div className="mt-12 max-w-container mx-auto px-5 md:px-16 grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-12">
            {/* Tagline */}
            {series.tagline && (
              <p className="text-primary font-display text-display-sm italic">"{series.tagline}"</p>
            )}

            {/* Synopsis */}
            <section className="space-y-4">
              <h2 className="font-display text-heading-md text-primary tracking-widest uppercase">Synopsis</h2>
              <p className="text-on-surface-variant font-body-lg text-base md:text-lg leading-relaxed">
                {cleanOverview}
              </p>
            </section>

            {/* Seasons and Episodes Section */}
            {series.seasons && series.seasons.length > 0 && (
              <section className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
                  <h2 className="font-display text-heading-md text-primary tracking-widest uppercase">
                    Seasons & Episodes
                  </h2>
                  {series.seasons.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto no-scrollbar max-w-full pb-2 sm:pb-0">
                      {series.seasons.map((season) => (
                        <button
                          key={season.season_number}
                          onClick={() => { setActiveSeason(season.season_number); setShowAllEpisodes(false); }}
                          className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition ${
                            activeSeason === season.season_number
                              ? 'bg-primary text-on-primary font-bold shadow'
                              : 'bg-white/5 text-on-surface-variant hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {season.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Episodes Feed */}
                {seasonLoading ? (
                  <div className="space-y-4 py-6">
                    <div className="h-20 bg-white/5 rounded-xl animate-pulse" />
                    <div className="h-20 bg-white/5 rounded-xl animate-pulse" />
                    <div className="h-20 bg-white/5 rounded-xl animate-pulse" />
                  </div>
                ) : seasonDetails?.episodes && seasonDetails.episodes.length > 0 ? (
                  <div className="space-y-4">
                    {(showAllEpisodes ? seasonDetails.episodes : seasonDetails.episodes.slice(0, 6)).map((ep) => (
                      <div
                        key={ep.id}
                        className="glass-card rounded-xl border border-white/10 overflow-hidden flex flex-col md:flex-row gap-4 p-4 hover:border-white/20 transition duration-300"
                      >
                        {/* Still Image */}
                        <div className="w-full md:w-40 aspect-video rounded-lg overflow-hidden bg-white/5 flex-shrink-0 relative">
                          {ep.still_path ? (
                            <img
                              src={getImageUrl(ep.still_path, 'w500')}
                              alt={ep.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-on-surface-variant/40">
                              <span className="material-symbols-outlined text-3xl">image</span>
                            </div>
                          )}
                          <span className="absolute bottom-2 right-2 bg-black/75 px-2 py-0.5 rounded text-[10px] font-bold text-white uppercase">
                            EP {ep.episode_number}
                          </span>
                        </div>

                        {/* Text Block */}
                        <div className="flex-grow space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display text-sm text-white uppercase tracking-wider line-clamp-1">
                              {ep.name}
                            </h3>
                            <div className="flex gap-3 text-xs text-on-surface-variant">
                              {ep.air_date && <span>{ep.air_date}</span>}
                              {ep.runtime && <span>• {ep.runtime} min</span>}
                            </div>
                          </div>
                          <p className="text-on-surface-variant text-sm leading-relaxed line-clamp-2">
                            {ep.overview || 'No episode overview available.'}
                          </p>
                        </div>
                      </div>
                    ))}

                    {/* Show More / Show Less Toggle */}
                    {seasonDetails.episodes.length > 6 && (
                      <button
                        onClick={() => setShowAllEpisodes((prev) => !prev)}
                        className="w-full py-2.5 rounded-xl border border-white/10 bg-white/3 hover:bg-white/8 hover:border-primary/30 hover:text-primary transition-all duration-200 text-on-surface-variant text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm">
                          {showAllEpisodes ? 'expand_less' : 'expand_more'}
                        </span>
                        {showAllEpisodes
                          ? `Show Less`
                          : `Show All ${seasonDetails.episodes.length} Episodes`}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="text-center text-on-surface-variant text-sm py-8">
                    No episode details found for this season.
                  </div>
                )}
              </section>
            )}

            {/* Crew */}
            <CrewRow crew={crew} />

            {/* Cast */}
            <CastRow cast={cast} />

            {/* Keywords */}
            <KeywordsRow keywords={keywords} />

            {/* Videos/Trailers Playlist */}
            {officialTrailer || otherVideos.length > 0 ? (
              <section className="space-y-6">
                <div className="space-y-1">
                  <h2 className="font-display text-heading-md text-primary tracking-widest uppercase">Official Video Preview</h2>
                  <p className="text-xs text-on-surface-variant/70">Click any video below to launch the video player modal.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Highlight official trailer first */}
                  {officialTrailer && (
                    <div
                      className="md:col-span-2 relative aspect-video rounded-xl overflow-hidden border border-white/10 cursor-pointer group"
                      onClick={() => setSelectedVideoKey(officialTrailer.key)}
                    >
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        src={getImageUrl(series.backdrop_path, 'w1280')}
                        alt="Official Trailer"
                      />
                      <div className="absolute inset-0 bg-black/60 flex flex-col justify-between p-6">
                        <span className="bg-primary text-on-primary text-[10px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded self-start">
                          OFFICIAL TRAILER
                        </span>
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-full bg-primary/95 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                            <span className="material-symbols-outlined text-on-primary text-3xl ml-1">play_arrow</span>
                          </div>
                          <div>
                            <h4 className="font-display text-heading-sm text-white uppercase tracking-wider">{officialTrailer.name}</h4>
                            <p className="text-xs text-on-surface-variant uppercase">{officialTrailer.type}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* List extra clips/teasers with YouTube thumbnails */}
                  {otherVideos.map((video) => (
                    <div
                      key={video.id}
                      onClick={() => setSelectedVideoKey(video.key)}
                      className="relative aspect-video rounded-xl overflow-hidden border border-white/10 cursor-pointer group bg-surface-container-low"
                    >
                      <img
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        src={`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`}
                        alt={video.name}
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/50 group-hover:bg-black/70 flex flex-col justify-between p-4 transition-colors z-10">
                        <span className="bg-white/10 text-white text-[9px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded self-start border border-white/10">
                          {video.type}
                        </span>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-primary transition-colors">
                            <span className="material-symbols-outlined text-white text-xl ml-0.5 group-hover:text-on-primary">play_arrow</span>
                          </div>
                          <span className="font-medium text-xs text-white line-clamp-2 uppercase tracking-wide">{video.name}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}          </div>

          {/* Right Column (Sidebar Stats) */}
          <div className="space-y-6">
            {/* Poster — animated border highlight */}
            <div className="relative group rounded-xl p-[2px] bg-gradient-to-b from-primary/40 via-primary/25 to-white/10 shadow-[0_6px_36px_rgba(0,0,0,0.6),0_0_12px_rgba(212,175,55,0.10)] hover:shadow-[0_12px_56px_rgba(0,0,0,0.75),0_0_32px_rgba(212,175,55,0.30)] transition-all duration-700 ease-out hover:-translate-y-1">
              {/* shimmer sweep */}
              <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-[900ms] ease-in-out" />
              </div>
              <div className="rounded-[10px] overflow-hidden">
                <img
                  src={getImageUrl(series.poster_path, 'w500')}
                  alt={series.name}
                  className="w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </div>
            </div>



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

        {/* Related Series (Full Width at Bottom) */}
        {relatedSeries.length > 0 && (
          <section className="mt-16 max-w-container mx-auto px-5 md:px-16 space-y-6">
            <h2 className="font-display text-heading-md text-primary tracking-widest uppercase">You May Also Like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {relatedSeries.slice(0, 6).map((s: any) => (
                <SeriesCard
                  key={s.id}
                  id={String(s.id)}
                  title={s.name}
                  posterUrl={getImageUrl(s.poster_path)}
                  genre={isAnime ? 'Anime' : 'Series'}
                  rating={s.vote_average}
                  year={s.first_air_date?.slice(0, 4)}
                  className="w-full"
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <CommunityReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        tmdbId={String(series.id)}
        mediaType="tv"
        title={series.name}
        onSuccess={() => {}}
      />
    </>
  );
};
export default SeriesDetails;
