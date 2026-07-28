import React from 'react';

interface LoadingSkeletonProps {
  type?: 'movie-card' | 'series-card' | 'hero' | 'text' | 'grid' | 'ranking-row';
  count?: number;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  type = 'movie-card',
  count = 1,
}) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'movie-card':
        return (
          <div className="space-y-3 w-full">
            <div className="aspect-[2/3] rounded-lg shimmer w-full" />
            <div className="space-y-2 px-1">
              <div className="h-3 shimmer rounded w-3/4" />
              <div className="h-2.5 shimmer rounded w-1/2" />
            </div>
          </div>
        );

      case 'series-card':
        return (
          <div className="space-y-3 w-[200px] flex-shrink-0">
            <div className="aspect-[2/3] rounded-lg shimmer w-full" />
            <div className="space-y-2 px-1">
              <div className="h-3 shimmer rounded w-3/4" />
              <div className="h-2.5 shimmer rounded w-1/2" />
            </div>
          </div>
        );

      case 'hero':
        return (
          <div className="relative w-full h-[62vh] md:h-[72vh] lg:h-[82vh] min-h-[480px] max-h-[700px] bg-surface-container-low overflow-hidden -mt-16 md:-mt-24">
            {/* Shimmer base */}
            <div className="absolute inset-0 shimmer opacity-30" />
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/20 to-transparent" />
            {/* Content area */}
            <div className="absolute bottom-12 md:bottom-16 left-5 md:left-16 space-y-4 max-w-lg">
              <div className="h-5 shimmer rounded w-28" />
              <div className="h-10 md:h-14 shimmer rounded w-80" />
              <div className="h-4 shimmer rounded w-48" />
              <div className="h-3 shimmer rounded w-64" />
              <div className="h-3 shimmer rounded w-56" />
              <div className="flex gap-3 pt-2">
                <div className="h-12 shimmer rounded-xl w-36" />
                <div className="h-12 shimmer rounded-xl w-32" />
              </div>
            </div>
            {/* Poster thumbnail */}
            <div className="absolute bottom-12 md:bottom-16 left-[calc(5rem_+_220px)] hidden sm:block">
              <div className="w-28 h-40 md:w-36 md:h-52 shimmer rounded-xl" />
            </div>
            {/* Rating pill */}
            <div className="absolute top-28 right-5 md:right-16 h-8 w-20 shimmer rounded-full" />
          </div>
        );

      case 'ranking-row':
        return (
          <div className="flex gap-6 overflow-hidden pb-4 pt-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="relative flex items-end w-[180px] flex-shrink-0">
                {/* Rank number placeholder */}
                <div className="absolute left-0 bottom-0 w-16 h-28 shimmer rounded opacity-30" />
                {/* Poster */}
                <div className="w-[130px] aspect-[2/3] shimmer rounded-lg ml-auto" />
              </div>
            ))}
          </div>
        );

      case 'text':
        return (
          <div className="space-y-2 w-full">
            <div className="h-4 shimmer rounded w-full" />
            <div className="h-4 shimmer rounded w-5/6" />
            <div className="h-4 shimmer rounded w-2/3" />
          </div>
        );

      case 'grid':
        return (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 w-full">
            {Array.from({ length: count }).map((_, idx) => (
              <div key={idx} className="space-y-3 w-full">
                <div className="aspect-[2/3] rounded-lg shimmer w-full" />
                <div className="space-y-2 px-1">
                  <div className="h-3 shimmer rounded w-3/4" />
                  <div className="h-2.5 shimmer rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  if (type === 'grid' || type === 'hero' || type === 'ranking-row') {
    return renderSkeleton();
  }

  return (
    <div className="flex flex-wrap gap-6 w-full">
      {Array.from({ length: count }).map((_, idx) => (
        <React.Fragment key={idx}>{renderSkeleton()}</React.Fragment>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
