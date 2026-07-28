import React from 'react';
import { useNavigate } from 'react-router-dom';
import getImageUrl from '@/utils/getImageUrl';
import getGenreName from '@/utils/genreMap';

interface RankAnimeItem {
  id: number;
  name: string;
  poster_path: string | null;
  vote_average: number;
  first_air_date?: string;
  genre_ids?: number[];
}

interface VerticalRankListProps {
  title: string;
  animeList: RankAnimeItem[];
}

export const VerticalRankList: React.FC<VerticalRankListProps> = ({ title, animeList }) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-4 bg-surface-container-low/40 p-5 rounded-2xl border border-white/5 shadow-xl h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className="block h-[2px] w-4 rounded-full bg-primary" />
          <h3 className="font-display text-sm tracking-widest text-primary uppercase">{title}</h3>
        </div>
        <div className="divide-y divide-white/5 space-y-3">
          {animeList.slice(0, 5).map((item, index) => {
            const displayGenre = item.genre_ids?.[0] ? getGenreName(String(item.genre_ids[0])) : 'Anime';
            const displayYear = item.first_air_date ? item.first_air_date.slice(0, 4) : '';

            return (
              <div
                key={item.id}
                onClick={() => navigate(`/series/${item.id}`)}
                className="flex items-center gap-4 pt-3 first:pt-0 cursor-pointer group"
              >
                {/* Outline Rank Number */}
                <span 
                  className="font-display text-2xl sm:text-3xl font-bold text-transparent tracking-tighter select-none w-6 text-center transition-colors group-hover:text-primary"
                  style={{ WebkitTextStroke: '1px rgba(212, 175, 55, 0.4)' }}
                >
                  {index + 1}
                </span>

                {/* Small Thumbnail */}
                <img
                  className="w-10 h-14 object-cover rounded border border-white/10 flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
                  src={getImageUrl(item.poster_path, 'w500')}
                  alt={item.name}
                  loading="lazy"
                />

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-white text-xs sm:text-sm font-semibold truncate group-hover:text-primary transition-colors uppercase tracking-wide">
                    {item.name}
                  </h4>
                  <p className="text-on-surface-variant text-[10px] mt-0.5 font-medium truncate font-body-sm">
                    {displayGenre} {displayYear ? `• ${displayYear}` : ''}
                  </p>
                </div>

                {/* Star rating */}
                <div className="flex items-center gap-1 flex-shrink-0 pl-1">
                  <span className="material-symbols-outlined text-primary text-[11px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  <span className="text-white text-xs font-semibold">{item.vote_average ? item.vote_average.toFixed(1) : '0.0'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button
        onClick={() => navigate('/anime')}
        className="w-full mt-4 bg-white/5 hover:bg-white/10 hover:text-primary transition-all duration-200 border border-white/5 rounded-xl py-2 text-[10px] font-bold tracking-widest uppercase font-label-caps"
      >
        VIEW FULL LIST
      </button>
    </div>
  );
};

export default VerticalRankList;
