import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '@/api/apiClient';
import { useUIStore } from '@/store/uiStore';

export interface MediaItem {
  id: string; // TMDB ID
  title: string;
  type: 'movie' | 'series';
  posterUrl: string;
  rating: number;
  duration?: string;
  genre: string;
  year?: string;
}

interface WatchlistState {
  items: MediaItem[];
  fetchWatchlist: () => Promise<void>;
  addItem: (item: MediaItem) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  isInWatchlist: (id: string) => boolean;
  clearWatchlist: () => void;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      items: [],

      fetchWatchlist: async () => {
        try {
          const response = await apiClient.get('/watchlist');
          const mapped: MediaItem[] = response.data.map((item: any) => ({
            id: item.tmdbId,
            title: item.title,
            type: item.mediaType === 'tv' ? 'series' : 'movie',
            posterUrl: item.posterPath,
            rating: item.rating,
            genre: item.mediaType === 'tv' ? 'Series' : 'Movie',
            year: item.releaseYear,
          }));
          set({ items: mapped });
        } catch (err) {
          console.error('Failed to sync watchlist from MongoDB:', err);
        }
      },

      addItem: async (item) => {
        const previousItems = get().items;

        // Optimistic UI updates
        if (!previousItems.some((i) => i.id === item.id)) {
          set({ items: [...previousItems, item] });
        }

        try {
          await apiClient.post('/watchlist', {
            tmdbId: item.id,
            mediaType: item.type === 'series' ? 'tv' : 'movie',
            title: item.title,
            posterPath: item.posterUrl,
            rating: item.rating,
            releaseYear: item.year || '',
          });
        } catch (err) {
          console.error('Failed to save watchlist to MongoDB:', err);
          set({ items: previousItems });
          useUIStore.getState().showToast('Failed to save to watchlist. Please try again.', 'error');
        }
      },

      removeItem: async (id) => {
        const previousItems = get().items;

        // Optimistic UI updates
        set({ items: previousItems.filter((i) => i.id !== id) });

        try {
          await apiClient.delete(`/watchlist/${id}`);
        } catch (err) {
          console.error('Failed to remove watchlist item from MongoDB:', err);
          set({ items: previousItems });
          useUIStore.getState().showToast('Failed to remove from watchlist. Please try again.', 'error');
        }
      },

      isInWatchlist: (id) => {
        return get().items.some((i) => i.id === id);
      },

      clearWatchlist: () => {
        set({ items: [] });
      },
    }),
    {
      name: 'cineplex-watchlist',
    }
  )
);
