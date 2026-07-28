import React from 'react';

export interface GenreChip {
  label: string;
  id: number | string | null;
  icon?: string;
}

interface GenreChipFilterProps {
  genres: GenreChip[];
  activeId: number | string | null;
  onSelect: (id: number | string | null) => void;
}

export const GenreChipFilter: React.FC<GenreChipFilterProps> = ({ genres, activeId, onSelect }) => (
  <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
    {genres.map((g) => {
      const isActive = activeId === g.id;
      return (
        <button
          key={g.label}
          onClick={() => onSelect(g.id)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-semibold uppercase tracking-widest border transition-all duration-200 whitespace-nowrap active:scale-95 ${
            isActive
              ? 'bg-primary text-background border-primary shadow-[0_0_16px_rgba(212,175,55,0.35)] scale-105'
              : 'bg-surface-container-high/40 border-outline-variant/30 text-on-surface-variant hover:border-primary/40 hover:text-on-surface hover:bg-surface-container-high/70'
          }`}
        >
          {g.icon && (
            <span
              className="material-symbols-outlined text-[14px]"
              style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
            >
              {g.icon}
            </span>
          )}
          {g.label}
        </button>
      );
    })}
  </div>
);

export default GenreChipFilter;
