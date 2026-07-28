export type ImageSize = 'w500' | 'w1280' | 'original';

export const FALLBACK_POSTER_URL =
  'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=300&h=450&q=80';

export const FALLBACK_BACKDROP_URL =
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1280&h=720&q=80';

export const getFallbackPosterUrl = (size: ImageSize = 'w500'): string => {
  if (size === 'w1280' || size === 'original') return FALLBACK_BACKDROP_URL;
  return FALLBACK_POSTER_URL;
};

export const getImageUrl = (
  path: string | null | undefined,
  size: ImageSize = 'w500'
): string => {
  if (!path) return getFallbackPosterUrl(size);
  return `https://image.tmdb.org/t/p/${size}${path}`;
};

export default getImageUrl;
