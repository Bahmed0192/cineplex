export interface TMDBVideo {
  id: string;
  key: string;
  site: string;
  type: string;
  name: string;
}

export const findTrailerKey = (videos: TMDBVideo[] | undefined): string | null => {
  if (!videos?.length) return null;

  const youtube = videos.filter((v) => v.site === 'YouTube');

  return (
    youtube.find((v) => v.type === 'Trailer' && v.name.toLowerCase().includes('official'))?.key ||
    youtube.find((v) => v.type === 'Trailer')?.key ||
    youtube.find((v) => v.type === 'Teaser')?.key ||
    null
  );
};

export const formatRuntime = (minutes: number | null | undefined): string => {
  if (!minutes) return 'N/A';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

export const formatCurrency = (amount: number | null | undefined): string => {
  if (!amount) return 'N/A';
  if (amount >= 1_000_000_000) return `$${(amount / 1_000_000_000).toFixed(1)}B`;
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(0)}M`;
  if (amount >= 1_000) return `$${(amount / 1_000).toFixed(0)}K`;
  return `$${amount}`;
};

export const getMediaStatusBadge = (
  mediaType: 'movie' | 'series',
  releaseDate?: string | null,
  status?: string | null
): string => {
  if (status === 'Ended' || status === 'Canceled') return status.toUpperCase();
  if (status === 'Returning Series' || status === 'In Production') return 'ONGOING';

  if (mediaType === 'movie' && releaseDate) {
    const release = new Date(releaseDate);
    const now = new Date();
    const diffDays = (release.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays > 0 && diffDays <= 90) return 'COMING SOON';
    if (diffDays <= 0 && diffDays >= -42) return 'NOW PLAYING';
  }

  return mediaType === 'movie' ? 'FEATURED' : 'SERIES';
};

export const mergeRecommendations = <T extends { id: number; vote_average?: number }>(
  similar: T[] = [],
  recommendations: T[] = [],
  limit = 12
): T[] => {
  const seen = new Set<number>();
  const merged: T[] = [];

  for (const item of [...filterRatedContent(recommendations), ...filterRatedContent(similar)]) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
    if (merged.length >= limit) break;
  }

  return merged;
};

/** Exclude unrated (0.0) and missing vote_average entries from TMDB result lists */
export const filterRatedContent = <T extends { vote_average?: number }>(
  items: T[] = []
): T[] => items.filter((item) => item.vote_average != null && item.vote_average > 0);
