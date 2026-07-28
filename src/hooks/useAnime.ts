import { useQuery } from '@tanstack/react-query';
import {
  getTopRatedAnime,
  getAiringAnime,
  getSeasonalAnime,
  getHiddenGemsAnime,
  getClassicAnime,
} from '@/api/anime';

export const useTopRatedAnime = (page = 1) =>
  useQuery({
    queryKey: ['anime', 'top-rated', page],
    queryFn: () => getTopRatedAnime(page),
    staleTime: 1000 * 60 * 30, // 30 min
  });

export const useAiringAnime = (page = 1) =>
  useQuery({
    queryKey: ['anime', 'airing', page],
    queryFn: () => getAiringAnime(page),
    staleTime: 1000 * 60 * 15, // 15 min — refreshes more often
  });

export const useSeasonalAnime = (page = 1) =>
  useQuery({
    queryKey: ['anime', 'seasonal', page],
    queryFn: () => getSeasonalAnime(page),
    staleTime: 1000 * 60 * 60, // 1 hour — seasons don't change often
  });

export const useHiddenGemsAnime = (page = 1) =>
  useQuery({
    queryKey: ['anime', 'hidden-gems', page],
    queryFn: () => getHiddenGemsAnime(page),
    staleTime: 1000 * 60 * 60,
  });

export const useClassicAnime = (page = 1) =>
  useQuery({
    queryKey: ['anime', 'classics', page],
    queryFn: () => getClassicAnime(page),
    staleTime: 1000 * 60 * 60 * 6, // 6 hours — classics don't change
  });
