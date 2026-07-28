import React from 'react';

interface RatingBadgeProps {
  rating: number;
  showText?: boolean;
}

export const RatingBadge: React.FC<RatingBadgeProps> = ({ rating, showText = false }) => {
  return (
    <div className="flex items-center gap-1 bg-surface-container-high/80 backdrop-blur-md px-3 py-1 rounded-full border border-outline-variant/40">
      <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
      <span className="text-on-surface font-label-caps text-label-caps whitespace-nowrap">
        {rating.toFixed(1)} {showText ? 'RATING' : ''}
      </span>
    </div>
  );
};
export default RatingBadge;
