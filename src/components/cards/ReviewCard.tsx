import React from 'react';
import RatingBadge from '@/components/ui/RatingBadge';
import { useQuery } from '@tanstack/react-query';
import { getMovieDetails } from '@/api/movies';
import getImageUrl from '@/utils/getImageUrl';
import PosterImage from '@/components/ui/PosterImage';

interface ReviewCardProps {
  id: string;
  authorName: string;
  authorRole?: string;
  avatarUrl: string;
  rating: number;
  date: string;
  content: string;
  title?: string;
  movieId?: string;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({
  authorName,
  authorRole = 'Film Critic',
  avatarUrl,
  rating,
  date,
  content,
  title,
  movieId,
}) => {
  const { data: movie } = useQuery({
    queryKey: ['movie-details-review-card', movieId],
    queryFn: () => getMovieDetails(movieId!),
    enabled: !!movieId,
  });

  const posterUrl = movie ? getImageUrl(movie.poster_path, 'w500') : null;

  return (
    <div className="glass-card rounded-xl p-6 space-y-4 border border-outline-variant/30 hover:border-outline-variant/60 transition-all duration-300 flex flex-col justify-between h-full">
      <div className="space-y-4">
        {/* Header Block with Critic Info and Poster */}
        <div className="flex justify-between items-start gap-4">
          <div className="flex gap-4">
            {posterUrl ? (
              <div className="w-16 h-24 rounded-lg overflow-hidden border border-outline-variant/30 flex-shrink-0 shadow-lg">
                <PosterImage
                  src={posterUrl}
                  alt={movie?.title || 'Movie Poster'}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              movieId && (
                <div className="w-16 h-24 rounded-lg bg-surface-container-high border border-outline-variant/30 flex-shrink-0 flex items-center justify-center">
                  <span className="material-symbols-outlined text-on-surface-variant/30">movie</span>
                </div>
              )
            )}
            
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-outline-variant/30">
                  <PosterImage
                    src={avatarUrl}
                    alt={authorName}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div>
                  <h4 className="text-on-surface font-title-md text-sm font-semibold">
                    {authorName}
                  </h4>
                  <span className="text-[10px] text-on-surface-variant/60 block">
                    {authorRole}
                  </span>
                </div>
              </div>
              
              {movie && (
                <span className="text-[10px] font-bold text-primary uppercase tracking-wider block pt-1">
                  For: {movie.title}
                </span>
              )}
            </div>
          </div>
          <RatingBadge rating={rating} />
        </div>

        {/* Critique Body */}
        <div className="space-y-2">
          {title && (
            <h5 className="text-on-surface font-title-md text-sm md:text-base font-semibold">
              {title}
            </h5>
          )}
          <p className="text-on-surface-variant font-body-sm text-sm leading-relaxed line-clamp-4 italic">
            "{content}"
          </p>
        </div>
      </div>

      {/* Date and CTA */}
      <div className="flex justify-between items-center pt-4 border-t border-outline-variant/20 text-xs text-on-surface-variant/40 mt-auto">
        <span>{date}</span>
        <button className="text-primary hover:underline font-label-caps tracking-wider text-[11px] font-bold">
          READ FULL REVIEW
        </button>
      </div>
    </div>
  );
};

export default ReviewCard;
