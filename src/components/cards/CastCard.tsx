import React from 'react';
import { Link } from 'react-router-dom';
import PosterImage from '@/components/ui/PosterImage';

interface CastCardProps {
  id: string;
  name: string;
  avatarUrl: string;
  characterName?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const CastCard: React.FC<CastCardProps> = ({
  id,
  name,
  avatarUrl,
  characterName,
  size = 'md',
}) => {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-24 h-24 md:w-32 md:h-32',
  };

  return (
    <Link to={`/actor/${id}`} className="flex flex-col items-center text-center gap-2 group cursor-pointer">
      <div className={`${sizeClasses[size]} rounded-full overflow-hidden border-2 border-outline-variant/30 group-hover:border-primary/50 transition-all duration-300 ease-premium p-0.5`}>
        <PosterImage
          src={avatarUrl}
          alt={name}
          className="w-full h-full object-cover rounded-full group-hover:scale-[1.07]"
          loading="lazy"
        />
      </div>
      <div>
        <span className="font-label-caps text-[10px] md:text-label-caps text-on-surface-variant group-hover:text-on-surface transition-colors uppercase block leading-tight max-w-[100px] line-clamp-2">
          {name}
        </span>
        {characterName && (
          <span className="text-[9px] md:text-[11px] text-on-surface-variant/50 block max-w-[100px] line-clamp-2 leading-tight mt-0.5">
            {characterName}
          </span>
        )}
      </div>
    </Link>
  );
};
export default CastCard;
