import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWatchlistStore } from '@/store/watchlistStore';
import getImageUrl from '@/utils/getImageUrl';

interface ScheduledAnimeItem {
  id: string | number;
  name: string;
  poster_path: string | null;
  vote_average: number;
  first_air_date: string;
  overview: string;
}

interface ScheduleWidgetProps {
  scheduledAnime: ScheduledAnimeItem[];
  allScheduledAnime: ScheduledAnimeItem[];
  activeScheduleDay: number;
  onDaySelect: (day: number) => void;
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

export const ScheduleWidget: React.FC<ScheduleWidgetProps> = ({
  scheduledAnime,
  allScheduledAnime,
  activeScheduleDay,
  onDaySelect,
}) => {
  const navigate = useNavigate();
  const { addItem, removeItem, isInWatchlist } = useWatchlistStore();
  const [hoveredItemId, setHoveredItemId] = useState<string | number | null>(null);

  // Mock schedule times and air status based on series ID for variety
  const getAirMetadata = (animeId: string | number, dayValue: number) => {
    const numId = typeof animeId === 'number' ? animeId : parseInt(animeId) || 0;
    const hour = (numId % 10) + 12; // 12:00 to 21:00
    const minute = (numId % 4) * 15; // 0, 15, 30, 45
    const timeString = `${hour}:${minute === 0 ? '00' : minute} JST`;

    // Determine current release status
    const currentDay = new Date().getDay();
    let statusLabel = 'UPCOMING';
    let statusColor = 'bg-white/5 text-on-surface-variant border-white/10';

    if (dayValue === currentDay) {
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
    } else if (dayValue < currentDay) {
      statusLabel = 'RELEASED';
      statusColor = 'bg-white/10 text-on-surface-variant/80 border-white/5';
    }

    return { timeString, statusLabel, statusColor };
  };

  const handleWatchlistClick = (e: React.MouseEvent, item: ScheduledAnimeItem) => {
    e.preventDefault();
    e.stopPropagation();
    const isSaved = isInWatchlist(String(item.id));
    if (isSaved) {
      removeItem(String(item.id));
    } else {
      addItem({
        id: String(item.id),
        title: item.name,
        type: 'series',
        posterUrl: getImageUrl(item.poster_path, 'w500'),
        rating: item.vote_average,
        genre: 'Anime',
        year: item.first_air_date?.slice(0, 4),
      });
    }
  };

  // Find preview details of the currently hovered item or the first item
  const selectedItem = scheduledAnime.find(item => item.id === hoveredItemId) || scheduledAnime[0];

  return (
    <section className="max-w-container mx-auto px-5 md:px-16 my-16">
      <div className="flex justify-between items-end mb-6 gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="block h-[2px] w-6 rounded-full bg-primary" />
          </div>
          <h2 className="font-display text-display-sm md:text-display-md text-white uppercase tracking-wide leading-none">
            Weekly Simulcast Schedule
          </h2>
          <p className="text-on-surface-variant/80 text-body-md">Browse airing schedule calendar by Japan broadcast times</p>
        </div>
      </div>

      {/* Weekday Chip Selector */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4 -mt-2">
        {DAYS_OF_WEEK.map((day) => {
          const isActive = activeScheduleDay === day.value;
          const dayCount = allScheduledAnime.filter((s) => {
            if (!s.first_air_date) return false;
            return new Date(s.first_air_date).getDay() === day.value;
          }).length;

          return (
            <button
              key={day.name}
              onClick={() => onDaySelect(day.value)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wider transition-all duration-300 flex-shrink-0 border uppercase font-label-caps active:scale-95 ${
                isActive
                  ? 'bg-primary text-background border-primary shadow-[0_0_12px_rgba(212,175,55,0.3)]'
                  : 'bg-white/5 text-on-surface-variant border-white/10 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>{day.label}</span>
              {dayCount > 0 && (
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold ${
                  isActive ? 'bg-background/20 text-background' : 'bg-white/10 text-primary'
                }`}>
                  {dayCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Grid Container split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
        
        {/* Left Column (Lists) */}
        <div className="lg:col-span-2 space-y-3 max-h-[500px] overflow-y-auto pr-2 no-scrollbar">
          {scheduledAnime.length > 0 ? (
            scheduledAnime.map((item) => {
              const { timeString, statusLabel, statusColor } = getAirMetadata(item.id, activeScheduleDay);
              const isSaved = isInWatchlist(String(item.id));
              const isHovered = hoveredItemId === item.id;

              return (
                <div
                  key={item.id}
                  onClick={() => navigate(`/series/${item.id}`)}
                  onMouseEnter={() => setHoveredItemId(item.id)}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-300 cursor-pointer shadow-lg group ${
                    isHovered || (!hoveredItemId && selectedItem?.id === item.id)
                      ? 'bg-white/10 border-primary/20 shadow-primary/5'
                      : 'bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/8'
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="font-mono text-xs text-primary/80 font-bold w-14 flex-shrink-0">
                      {timeString.split(' ')[0]}
                    </span>
                    <img
                      className="w-10 h-14 object-cover rounded border border-white/10 flex-shrink-0 transition-transform duration-300 group-hover:scale-103"
                      src={getImageUrl(item.poster_path, 'w500')}
                      alt={item.name}
                      loading="lazy"
                    />
                    <div className="min-w-0">
                      <h4 className="text-white text-sm font-semibold truncate group-hover:text-primary transition-colors">
                        {item.name}
                      </h4>
                      <p className="text-on-surface-variant text-[11px] mt-0.5 line-clamp-1 font-body-sm">
                        Rating: {item.vote_average ? `${item.vote_average.toFixed(1)} ★` : 'N/A'} • {item.first_air_date?.slice(0, 4)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0 pl-2">
                    <span className={`text-[9px] border px-2 py-0.5 rounded-full font-bold uppercase tracking-wider font-label-caps ${statusColor}`}>
                      {statusLabel}
                    </span>
                    <button
                      onClick={(e) => handleWatchlistClick(e, item)}
                      className={`p-2 rounded-full border transition-all duration-200 ${
                        isSaved 
                          ? 'bg-primary border-primary text-background' 
                          : 'bg-white/5 border-white/10 text-white hover:border-primary hover:text-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[12px] font-bold">
                        {isSaved ? 'check' : 'bookmark'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="rounded-xl border border-dashed border-white/15 p-12 flex flex-col items-center justify-center text-center bg-white/2 h-full min-h-[300px]">
              <span className="material-symbols-outlined text-3xl text-primary/45 mb-2 animate-pulse">event_busy</span>
              <h4 className="font-display text-base text-white/70 uppercase tracking-wider">No Scheduled Airings</h4>
              <p className="text-on-surface-variant text-xs mt-2 max-w-xs leading-relaxed">
                No anime simulcasts scheduled for this day. Toggle other days of the week to explore.
              </p>
            </div>
          )}
        </div>

        {/* Right Column (Visual Spotlight of the Selected Day Show) */}
        {selectedItem && (
          <div className="hidden lg:block relative rounded-2xl overflow-hidden border border-white/10 bg-surface-container-low/50 shadow-2xl p-5 flex flex-col justify-between h-[450px]">
            {/* Backdrop overlay */}
            <div
              className="absolute inset-0 bg-cover bg-center opacity-10 pointer-events-none filter blur-sm scale-105"
              style={{ backgroundImage: `url(${getImageUrl(selectedItem.poster_path, 'w500')})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low via-transparent to-transparent pointer-events-none" />

            <div className="relative z-10 space-y-3">
              <img
                src={getImageUrl(selectedItem.poster_path, 'w500')}
                alt={selectedItem.name}
                className="w-full h-[220px] object-cover rounded-xl border border-white/10 shadow-lg"
                loading="lazy"
              />
              <div>
                <h3 className="text-white font-display text-lg uppercase tracking-wide line-clamp-1">
                  {selectedItem.name}
                </h3>
                <p className="text-primary text-xs font-semibold tracking-wider font-label-caps mt-0.5">
                  Rating: {selectedItem.vote_average ? `${selectedItem.vote_average.toFixed(1)} ★` : 'N/A'}
                </p>
              </div>
              <p className="text-on-surface-variant text-xs leading-relaxed line-clamp-4">
                {selectedItem.overview || "Select another airing series from the schedule list to view details and overview synopsis."}
              </p>
            </div>

            <button
              onClick={() => navigate(`/series/${selectedItem.id}`)}
              className="relative z-10 w-full bg-white/5 border border-white/10 hover:border-primary/40 hover:text-primary transition-all duration-200 rounded-xl py-2 text-xs font-bold tracking-widest uppercase font-label-caps"
            >
              EXPLORE EPISODES
            </button>
          </div>
        )}

      </div>
    </section>
  );
};

export default ScheduleWidget;
