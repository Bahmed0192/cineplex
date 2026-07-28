import React from 'react';
import CastCard from '@/components/cards/CastCard';
import getImageUrl from '@/utils/getImageUrl';

interface CastMember {
  id: number;
  name: string;
  profile_path: string | null;
  character?: string;
}

interface CastRowProps {
  cast: CastMember[];
}

export const CastRow: React.FC<CastRowProps> = ({ cast }) => {
  if (!cast || cast.length === 0) return null;

  return (
    <section className="space-y-6">
      <h2 className="font-display text-heading-md text-primary tracking-widest uppercase">Cast</h2>
      <div className="relative">
        <div className="flex gap-8 overflow-x-auto no-scrollbar py-2 pr-12">
          {cast.map((member) => (
            <CastCard
              key={member.id}
              id={String(member.id)}
              name={member.name}
              avatarUrl={getImageUrl(member.profile_path, 'w500')}
              characterName={member.character}
              size="md"
            />
          ))}
        </div>
        {/* Subtle right-edge scrolling fade mask */}
        <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-[#0A0F1E] to-transparent pointer-events-none" />
      </div>
    </section>
  );
};

export default CastRow;
