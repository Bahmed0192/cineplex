import { create } from 'zustand';

interface SearchFilters {
  genre: string;
  year: string;
  sortBy: string;
}

interface SearchState {
  query: string;
  filters: SearchFilters;
  setQuery: (query: string) => void;
  setFilter: (key: keyof SearchFilters, value: string) => void;
  resetFilters: () => void;
}

export const useSearchStore = create<SearchState>((set) => ({
  query: '',
  filters: {
    genre: '',
    year: '',
    sortBy: 'trending',
  },
  setQuery: (query) => set({ query }),
  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),
  resetFilters: () =>
    set({
      query: '',
      filters: {
        genre: '',
        year: '',
        sortBy: 'trending',
      },
    }),
}));
