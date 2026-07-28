import { apiClient } from './apiClient';

export const tmdbFetch = async <T>(endpoint: string): Promise<T> => {
  let proxyPath = endpoint;

  if (endpoint.startsWith('/trending/movie/week')) {
    proxyPath = '/tmdb/movie/trending';
  } else if (endpoint.startsWith('/movie/popular')) {
    const page = new URLSearchParams(endpoint.split('?')[1] || '').get('page') || '1';
    proxyPath = `/tmdb/movie/popular?page=${page}`;
  } else if (endpoint.startsWith('/movie/now_playing')) {
    const page = new URLSearchParams(endpoint.split('?')[1] || '').get('page') || '1';
    proxyPath = `/tmdb/movie/now_playing?page=${page}`;
  } else if (endpoint.startsWith('/movie/')) {
    const id = endpoint.split('/')[2]?.split('?')[0];
    proxyPath = `/tmdb/movie/${id}`;
  } else if (endpoint.startsWith('/trending/tv/week')) {
    // Map trending tv to popular tv proxy
    proxyPath = '/tmdb/tv/popular';
  } else if (endpoint.startsWith('/tv/popular')) {
    const page = new URLSearchParams(endpoint.split('?')[1] || '').get('page') || '1';
    proxyPath = `/tmdb/tv/popular?page=${page}`;
  } else if (endpoint.startsWith('/tv/') && endpoint.includes('/season/')) {
    const parts = endpoint.split('/');
    const id = parts[2];
    const season_number = parts[4]?.split('?')[0];
    proxyPath = `/tmdb/tv/${id}/season/${season_number}`;
  } else if (endpoint.startsWith('/tv/')) {
    const id = endpoint.split('/')[2]?.split('?')[0];
    proxyPath = `/tmdb/tv/${id}`;
  } else if (endpoint.startsWith('/anime/popular')) {
    const page = new URLSearchParams(endpoint.split('?')[1] || '').get('page') || '1';
    proxyPath = `/tmdb/anime/popular?page=${page}`;
  } else if (endpoint.startsWith('/person/')) {
    const id = endpoint.split('/')[2]?.split('?')[0];
    proxyPath = `/tmdb/person/${id}`;
  } else if (endpoint.startsWith('/search/')) {
    const parts = endpoint.split('?')[0].split('/');
    const type = parts[2]; // 'movie', 'tv', or 'person'
    const query = new URLSearchParams(endpoint.split('?')[1] || '').get('query') || '';
    const page = new URLSearchParams(endpoint.split('?')[1] || '').get('page') || '1';
    proxyPath = `/tmdb/search?query=${encodeURIComponent(query)}&page=${page}&type=${type}`;
  } else if (endpoint.startsWith('/discover/movie')) {
    const genre = new URLSearchParams(endpoint.split('?')[1] || '').get('with_genres') || '';
    const page = new URLSearchParams(endpoint.split('?')[1] || '').get('page') || '1';
    proxyPath = `/tmdb/discover?genre=${genre}&page=${page}`;
  } else if (endpoint.startsWith('/discover/tv')) {
    const params = new URLSearchParams(endpoint.split('?')[1] || '').toString();
    proxyPath = `/tmdb/tv/discover?${params}`;
  } else if (endpoint.startsWith('/tv/on_the_air')) {
    const params = new URLSearchParams(endpoint.split('?')[1] || '').toString();
    proxyPath = params ? `/tmdb/tv/on_the_air?${params}` : '/tmdb/tv/on_the_air';
  }

  const response = await apiClient.get(proxyPath);
  return response.data as T;
};

export default tmdbFetch;
