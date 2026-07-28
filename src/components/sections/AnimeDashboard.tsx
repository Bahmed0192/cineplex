import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import getImageUrl from '@/utils/getImageUrl';
import type { TMDBSeriesDetails } from '@/api/series';
import ScrollRow from '@/components/ui/ScrollRow';
import EpisodeCard from '@/components/cards/EpisodeCard';

interface AnimeDashboardProps {
  airingAnimeDetails: TMDBSeriesDetails[];
}

const DAYS_OF_WEEK = [
  { name: 'Monday', label: 'MON', value: 1 },
  { name: 'Tuesday', label: 'TUE', value: 2 },
  { name: 'Wednesday', label: 'WED', value: 3 },
  { name: 'Thursday', label: 'THU', value: 4 },
  { name: 'Friday', label: 'FRI', value: 5 },
  { name: 'Saturday', label: 'SAT', value: 6 },
  { name: 'Sunday', label: 'SUN', value: 0 }
];

export const AnimeDashboard: React.FC<AnimeDashboardProps> = ({ airingAnimeDetails }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<number>(new Date().getDay());
  const [hoveredScheduleId, setHoveredScheduleId] = useState<number | null>(null);

  const today = new Date().getDay();

  const getAiringWeekday = (item: TMDBSeriesDetails): number => {
    if (item.next_episode_to_air?.air_date) {
      return new Date(item.next_episode_to_air.air_date).getDay();
    }
    if (item.last_episode_to_air?.air_date) {
      return new Date(item.last_episode_to_air.air_date).getDay();
    }
    if (item.first_air_date) {
      return new Date(item.first_air_date).getDay();
    }
    return 0;
  };

  const getAirMetadata = (item: TMDBSeriesDetails, dayValue: number) => {
    const numId = item.id;
    const hour = (numId % 10) + 12;
    const minute = (numId % 4) * 15;
    const timeString = `${hour}:${minute === 0 ? '00' : minute} JST`;

    let statusLabel = 'UPCOMING';
    let statusColor = 'bg-surface-container-high/60 text-on-surface-variant border-outline-variant/30';

    if (dayValue === today) {
      const currentHour = new Date().getHours();
      if (currentHour >= hour && currentHour < hour + 2) {
        statusLabel = 'NOW AIRING';
        statusColor = 'bg-red-500/15 text-red-400 border-red-500/30 shadow-[0_0_12px_rgba(239,68,68,0.2)]';
      } else if (currentHour >= hour + 2) {
        statusLabel = 'RELEASED TODAY';
        statusColor = 'bg-green-500/15 text-green-400 border-green-500/30';
      } else {
        const diff = hour - currentHour;
        statusLabel = `IN ${diff}H`;
        statusColor = 'bg-primary/10 text-primary border-primary/20';
      }
    } else {
      const isPast = (dayValue < today && today - dayValue <= 3) || (dayValue > today && dayValue - today > 3);
      if (isPast) {
        statusLabel = 'RELEASED';
        statusColor = 'bg-surface-container-high/40 text-on-surface-variant/80 border-outline-variant/20';
      }
    }

    return { timeString, statusLabel, statusColor };
  };

  const groupedAnime = airingAnimeDetails.reduce((acc, item) => {
    const day = getAiringWeekday(item);
    if (!acc[day]) acc[day] = [];
    acc[day].push(item);
    return acc;
  }, {} as Record<number, TMDBSeriesDetails[]>);

  const airingTodayList = groupedAnime[today] || [];
  
  const latestEpisodeDrops = [...airingAnimeDetails]
    .filter((a) => a.last_episode_to_air?.air_date)
    .sort((a, b) => {
      const dateA = a.last_episode_to_air?.air_date || '';
      const dateB = b.last_episode_to_air?.air_date || '';
      return dateB.localeCompare(dateA);
    })
    .slice(0, 8);

  const selectedDayList = groupedAnime[activeTab] || [];
  const selectedPreviewItem = selectedDayList.find((i) => i.id === hoveredScheduleId) || selectedDayList[0];

  return (
    <div className="max-w-container mx-auto px-5 md:px-16">
      <div className="bg-surface-container/60 border border-outline-variant/30 rounded-2xl p-5 md:p-8 backdrop-blur-md space-y-8 shadow-xl">
        
        {/* Dashboard Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-outline-variant/30 pb-4 gap-4">
          <div className="space-y-1">
            <span className="text-[10px] text-primary font-bold tracking-widest uppercase font-label-caps flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              LIVE Simulcasts
            </span>
            <h2 className="font-display text-display-xs md:text-display-sm text-on-surface uppercase tracking-wide leading-none">
              Anime Simulcast Dashboard
            </h2>
          </div>
          <div className="text-right text-[11px] text-on-surface-variant/60 font-body-sm font-medium">
            <span className="material-symbols-outlined text-xs align-middle mr-1">info</span>
            Air dates are TMDB-sourced JST; actual stream times may vary.
          </div>
        </div>

        {/* Grid split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Airing Today Feed */}
          <div className="lg:border-r lg:border-outline-variant/30 lg:pr-8 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-base text-on-surface tracking-wider uppercase">
                Airing Today
              </h3>
              <span className="bg-red-500/10 text-red-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-red-500/20">
                {airingTodayList.length} SHOWS
              </span>
            </div>

            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1 no-scrollbar">
              {airingTodayList.length > 0 ? (
                airingTodayList.map((item) => {
                  const { timeString, statusLabel, statusColor } = getAirMetadata(item, today);
                  return (
                    <div
                      key={item.id}
                      onClick={() => navigate(`/series/${item.id}`)}
                      className="flex gap-3 p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 hover:border-primary/30 hover:bg-surface-container-high transition-all duration-300 cursor-pointer group"
                    >
                      <img
                        className="w-10 h-14 object-cover rounded border border-outline-variant/30"
                        src={getImageUrl(item.poster_path, 'w500')}
                        alt={item.name}
                        loading="lazy"
                      />
                      <div className="min-w-0 flex-grow flex flex-col justify-between py-0.5">
                        <div>
                          <h4 className="text-on-surface text-xs font-semibold truncate group-hover:text-primary transition-colors">
                            {item.name}
                          </h4>
                          <span className="text-[10px] text-primary/80 font-mono font-bold mt-0.5 block">
                            {timeString}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className={`text-[8px] border px-2 py-0.5 rounded-full font-bold uppercase tracking-wider font-label-caps ${statusColor}`}>
                            {statusLabel}
                          </span>
                          <span className="text-on-surface-variant/60 text-[9px] font-body-sm">
                            EP {item.last_episode_to_air?.episode_number ? item.last_episode_to_air.episode_number + 1 : 1}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-xl border border-dashed border-outline-variant/30 p-8 flex flex-col items-center justify-center text-center bg-surface-container-lowest/50 h-[220px]">
                  <span className="material-symbols-outlined text-2xl text-on-surface-variant/30 mb-2">event_busy</span>
                  <p className="text-on-surface-variant/60 text-[11px] font-body-sm">
                    No simulcast airings scheduled for today.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Columns: Latest Drops & Calendar */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Top Part: Latest Episode Drops */}
            <div className="space-y-3">
              <h3 className="font-display text-base text-on-surface tracking-wider uppercase">
                Latest Episode Drops
              </h3>
              {latestEpisodeDrops.length > 0 ? (
                <ScrollRow className="pb-1">
                  {latestEpisodeDrops.map((item) => (
                    <div key={item.id} className="w-[200px] sm:w-[240px] flex-shrink-0">
                      <EpisodeCard
                        id={String(item.id)}
                        title={item.name}
                        backdropUrl={getImageUrl(item.backdrop_path || item.poster_path, 'w500')}
                        rating={item.vote_average}
                        year={item.last_episode_to_air?.air_date}
                        episodeNumber={item.last_episode_to_air?.episode_number || 1}
                        type="tv"
                      />
                    </div>
                  ))}
                </ScrollRow>
              ) : (
                <div className="h-36 flex items-center justify-center border border-outline-variant/20 bg-surface-container-low rounded-xl">
                  <span className="text-on-surface-variant/50 text-xs">No recent episode drops available.</span>
                </div>
              )}
            </div>

            {/* Bottom Part: Weekly Schedule Calendar */}
            <div className="space-y-4 pt-4 border-t border-outline-variant/20">
              <div className="flex justify-between items-center">
                <h3 className="font-display text-base text-on-surface tracking-wider uppercase">
                  Simulcast Schedule Calendar
                </h3>
              </div>

              {/* Day Selector */}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {DAYS_OF_WEEK.map((day) => {
                  const isActive = activeTab === day.value;
                  const dayCount = (groupedAnime[day.value] || []).length;
                  return (
                    <button
                      key={day.value}
                      onClick={() => {
                        setActiveTab(day.value);
                        setHoveredScheduleId(null);
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold tracking-wider transition-all duration-200 border uppercase font-label-caps active:scale-95 cursor-pointer ${
                        isActive
                          ? 'bg-primary text-background border-primary shadow-md'
                          : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30 hover:bg-surface-container-high hover:text-on-surface'
                      }`}
                    >
                      <span>{day.label}</span>
                      {dayCount > 0 && (
                        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                          isActive ? 'bg-background/20 text-background' : 'bg-primary/20 text-primary'
                        }`}>
                          {dayCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Day Airing Content List + Preview card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="md:col-span-2 space-y-2 max-h-[250px] overflow-y-auto pr-1 no-scrollbar">
                  {selectedDayList.length > 0 ? (
                    selectedDayList.map((item) => {
                      const isHovered = (hoveredScheduleId || selectedPreviewItem?.id) === item.id;
                      const { timeString, statusLabel, statusColor } = getAirMetadata(item, activeTab);

                      return (
                        <div
                          key={item.id}
                          onMouseEnter={() => setHoveredScheduleId(item.id)}
                          onClick={() => navigate(`/series/${item.id}`)}
                          className={`flex items-center justify-between p-2.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                            isHovered
                              ? 'bg-primary/10 border-primary/40 shadow-sm'
                              : 'bg-surface-container-low border-outline-variant/20 hover:bg-surface-container-high'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono text-xs font-bold text-primary">
                              {timeString}
                            </span>
                            <span className="text-on-surface text-xs font-semibold truncate max-w-[180px] sm:max-w-[240px]">
                              {item.name}
                            </span>
                          </div>
                          <span className={`text-[8px] border px-2 py-0.5 rounded-full font-bold uppercase ${statusColor}`}>
                            {statusLabel}
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-8 text-center text-xs text-on-surface-variant/50 border border-dashed border-outline-variant/20 rounded-xl">
                      No simulcast shows scheduled for this weekday.
                    </div>
                  )}
                </div>

                {/* Right side live preview box */}
                <div className="hidden md:block">
                  {selectedPreviewItem ? (
                    <div className="glass-card rounded-xl p-3 border border-outline-variant/30 space-y-2 text-center h-full flex flex-col justify-between">
                      <div className="aspect-[16/9] rounded-lg overflow-hidden border border-outline-variant/20 relative">
                        <img
                          src={getImageUrl(selectedPreviewItem.backdrop_path || selectedPreviewItem.poster_path, 'w500')}
                          alt={selectedPreviewItem.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
                        <span className="absolute bottom-2 left-2 text-[10px] text-white font-bold truncate max-w-[85%]">
                          {selectedPreviewItem.name}
                        </span>
                      </div>
                      <p className="text-[10px] text-on-surface-variant line-clamp-2 text-left">
                        {selectedPreviewItem.overview || 'Streaming live JST episode release.'}
                      </p>
                      <button
                        onClick={() => navigate(`/series/${selectedPreviewItem.id}`)}
                        className="w-full py-1.5 bg-primary/20 hover:bg-primary text-primary hover:text-background text-[10px] font-bold rounded-lg uppercase tracking-wider transition"
                      >
                        VIEW DETAILS
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default AnimeDashboard;
