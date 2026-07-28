import React from 'react';
import { Link } from 'react-router-dom';
import PosterImage from '@/components/ui/PosterImage';

interface PersonCardProps {
  id: string;
  name: string;
  profilePath: string | null;
  knownFor: string;
  className?: string;
}

export const PersonCard: React.FC<PersonCardProps> = ({
  id,
  name,
  profilePath,
  knownFor,
  className = '',
}) => {
  return (
    <Link
      to={`/actor/${id}`}
      className={`group relative block rounded-xl overflow-hidden border border-white/8 bg-surface-container-low shadow-2xl cursor-pointer transition-all duration-300 ease-premium hover:scale-[1.04] hover:shadow-[0_16px_32px_rgba(0,0,0,0.65),0_0_24px_rgba(212,175,55,0.18)] hover:border-primary/20 ${className}`}
    >
      <div className="aspect-[2/3] overflow-hidden bg-white/5 relative">
        <PosterImage
          path={profilePath}
          alt={name}
          size="w500"
          className="w-full h-full object-cover group-hover:scale-[1.07]"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1E] via-[#0A0F1E]/40 to-transparent pointer-events-none" />
      </div>

      <div className="absolute bottom-4 left-4 right-4 z-10 space-y-1 pointer-events-none">
        <h4 className="text-white font-title-md text-sm md:text-base font-semibold group-hover:text-primary transition-colors line-clamp-1 uppercase">
          {name}
        </h4>
        <span className="text-[10px] md:text-xs text-on-surface-variant/80 block uppercase tracking-wider font-semibold">
          {knownFor}
        </span>
      </div>
    </Link>
  );
};

export default PersonCard;
