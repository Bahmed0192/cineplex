import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { usePersonDetails } from '@/hooks/useTMDB';
import getImageUrl from '@/utils/getImageUrl';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import EmptyState from '@/components/states/EmptyState';
import MovieCard from '@/components/cards/MovieCard';
import PageHeader from '@/components/ui/PageHeader';
import GoldButton from '@/components/ui/GoldButton';

export const ActorProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: person, isLoading, isError } = usePersonDetails(id);

  // States for clean navigation tabs & load more limits
  const [activeTab, setActiveTab] = useState<'movies' | 'tv'>('movies');
  const [movieLimit, setMovieLimit] = useState(15);
  const [tvLimit, setTvLimit] = useState(15);

  if (isLoading) {
    return (
      <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-12">
        <LoadingSkeleton type="text" />
      </div>
    );
  }

  if (isError || !person) {
    return (
      <div className="py-20">
        <EmptyState
          icon="person_search"
          title="Profile Not Found"
          description="We couldn't locate this person's profile in our database."
          actionLabel="Go Home"
          onAction={() => navigate('/')}
        />
      </div>
    );
  }

  const movieCredits = [...(person.movie_credits?.cast || [])]
    .filter((m) => m.release_date)
    .sort((a, b) => b.release_date.localeCompare(a.release_date));

  const tvCredits = [...(person.tv_credits?.cast || [])]
    .filter((t) => t.first_air_date)
    .sort((a, b) => b.first_air_date.localeCompare(a.first_air_date));

  const knownFor = [...(person.movie_credits?.cast || [])]
    .sort((a, b) => b.vote_average - a.vote_average)
    .slice(0, 6);

  // Limit listings based on UI collapse-state counters
  const visibleMovies = movieCredits.slice(0, movieLimit);
  const visibleTV = tvCredits.slice(0, tvLimit);

  return (
    <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-12 pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        
        {/* Left Column: Profile Photo + Stats */}
        <div className="space-y-6">
          <div className="aspect-[2/3] rounded-xl overflow-hidden border border-white/10 glass-card">
            <img
              className="w-full h-full object-cover"
              src={getImageUrl(person.profile_path, 'w500')}
              alt={person.name}
            />
          </div>
          <div className="space-y-4">
            <PageHeader title={person.name} />
            <div className="glass-card rounded-xl p-6 border border-white/10 space-y-4 text-sm divide-y divide-white/5">
              {person.birthday && (
                <div className="flex justify-between pb-4">
                  <span className="text-on-surface-variant">Born</span>
                  <span className="text-white font-semibold">{person.birthday}</span>
                </div>
              )}
              {person.place_of_birth && (
                <div className="flex justify-between pt-4">
                  <span className="text-on-surface-variant">Birthplace</span>
                  <span className="text-white font-semibold text-right max-w-[60%]">{person.place_of_birth}</span>
                </div>
              )}
            </div>

            {/* Known For (top films links list) */}
            {knownFor.length > 0 && (
              <div className="glass-card rounded-xl p-6 border border-white/10 space-y-3">
                <h3 className="font-label-caps text-xs text-primary tracking-widest uppercase">Known For</h3>
                <ul className="space-y-2 text-xs text-on-surface-variant">
                  {knownFor.map((film) => (
                    <li key={film.id} className="flex gap-2 items-start">
                      <span className="material-symbols-outlined text-primary text-sm shrink-0">movie</span>
                      <Link to={`/movies/${film.id}`} className="hover:text-primary transition-colors truncate">
                        {film.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Biography & Tabbed Filmography lists */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* Biography */}
          {person.biography && (
            <section className="space-y-4">
              <h2 className="font-display text-heading-md text-primary tracking-widest uppercase">Biography</h2>
              <p className="text-on-surface-variant text-base leading-relaxed whitespace-pre-line">
                {person.biography}
              </p>
            </section>
          )}

          {/* Best Known For Grid */}
          {knownFor.length > 0 && (
            <section className="space-y-6">
              <h2 className="font-display text-heading-md text-primary tracking-widest uppercase">Best Known For</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {knownFor.map((film) => (
                  <MovieCard
                    key={film.id}
                    id={String(film.id)}
                    title={film.title}
                    posterUrl={getImageUrl(film.poster_path)}
                    rating={film.vote_average}
                    genre="Movie"
                    year={film.release_date?.slice(0, 4)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Tabbed Credits Section */}
          <section className="space-y-6">
            <div className="flex border-b border-white/10">
              <button
                onClick={() => setActiveTab('movies')}
                className={`pb-4 px-6 font-display text-heading-sm tracking-wider uppercase border-b-2 transition-colors ${
                  activeTab === 'movies'
                    ? 'border-primary text-primary font-bold'
                    : 'border-transparent text-on-surface-variant hover:text-white'
                }`}
              >
                Filmography ({movieCredits.length})
              </button>
              <button
                onClick={() => setActiveTab('tv')}
                className={`pb-4 px-6 font-display text-heading-sm tracking-wider uppercase border-b-2 transition-colors ${
                  activeTab === 'tv'
                    ? 'border-primary text-primary font-bold'
                    : 'border-transparent text-on-surface-variant hover:text-white'
                }`}
              >
                TV Credits ({tvCredits.length})
              </button>
            </div>

            {/* Movie Tab Pane */}
            {activeTab === 'movies' && (
              <div className="space-y-6">
                {movieCredits.length > 0 ? (
                  <>
                    <div className="glass-card rounded-xl border border-white/10 overflow-hidden divide-y divide-white/5">
                      {visibleMovies.map((film) => (
                        <div
                          key={`${film.id}-${film.character}`}
                          className="flex items-center gap-4 p-4 hover:bg-white/5 transition duration-300"
                        >
                          <div className="w-10 h-14 rounded overflow-hidden border border-white/10 flex-shrink-0 bg-white/5">
                            <img
                              src={getImageUrl(film.poster_path, 'w500')}
                              alt=""
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          </div>
                          <div className="flex-grow min-w-0">
                            <Link
                              to={`/movies/${film.id}`}
                              className="text-white font-title-md font-semibold text-sm hover:text-primary transition-colors block truncate"
                            >
                              {film.title}
                            </Link>
                            {film.character && (
                              <span className="text-xs text-on-surface-variant/60 block mt-0.5 truncate">
                                as {film.character}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-xs flex-shrink-0">
                            <span className="text-on-surface-variant font-mono">{film.release_date?.slice(0, 4)}</span>
                            {film.vote_average > 0 && (
                              <span className="bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 rounded text-[10px] font-semibold">
                                {film.vote_average.toFixed(1)}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Show More Movie trigger button */}
                    {movieCredits.length > movieLimit && (
                      <div className="flex justify-center pt-2">
                        <GoldButton onClick={() => setMovieLimit((prev) => prev + 15)} className="text-xs px-5 py-2">
                          SHOW MORE FILMS
                        </GoldButton>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8 text-on-surface-variant text-sm">No filmography records found.</div>
                )}
              </div>
            )}

            {/* TV Tab Pane */}
            {activeTab === 'tv' && (
              <div className="space-y-6">
                {tvCredits.length > 0 ? (
                  <>
                    <div className="glass-card rounded-xl border border-white/10 overflow-hidden divide-y divide-white/5">
                      {visibleTV.map((show) => (
                        <div
                          key={`${show.id}-${show.character}`}
                          className="flex items-center gap-4 p-4 hover:bg-white/5 transition duration-300"
                        >
                          <div className="w-10 h-14 rounded overflow-hidden border border-white/10 flex-shrink-0 bg-white/5">
                            <img
                              src={getImageUrl(show.poster_path, 'w500')}
                              alt=""
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          </div>
                          <div className="flex-grow min-w-0">
                            <Link
                              to={`/series/${show.id}`}
                              className="text-white font-title-md font-semibold text-sm hover:text-primary transition-colors block truncate"
                            >
                              {show.name}
                            </Link>
                            {show.character && (
                              <span className="text-xs text-on-surface-variant/60 block mt-0.5 truncate">
                                as {show.character}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-xs flex-shrink-0">
                            <span className="text-on-surface-variant font-mono">{show.first_air_date?.slice(0, 4)}</span>
                            {show.vote_average > 0 && (
                              <span className="bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 rounded text-[10px] font-semibold">
                                {show.vote_average.toFixed(1)}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Show More TV Credits trigger button */}
                    {tvCredits.length > tvLimit && (
                      <div className="flex justify-center pt-2">
                        <GoldButton onClick={() => setTvLimit((prev) => prev + 15)} className="text-xs px-5 py-2">
                          SHOW MORE SHOWS
                        </GoldButton>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8 text-on-surface-variant text-sm">No television records found.</div>
                )}
              </div>
            )}
          </section>

        </div>
      </div>
    </div>
  );
};

export default ActorProfile;
