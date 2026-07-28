import { create } from 'zustand';

export type ThemeMode = 'dark' | 'light' | 'system';
export type EffectiveTheme = 'dark' | 'light';

interface ThemeState {
  themeMode: ThemeMode;
  effectiveTheme: EffectiveTheme;
  setThemeMode: (mode: ThemeMode) => void;
  initTheme: () => void;
}

const STORAGE_KEY = 'cineplex_theme';

const getSystemTheme = (): EffectiveTheme => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'dark';
};

const applyThemeToDOM = (effective: EffectiveTheme) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (effective === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
    root.setAttribute('data-theme', 'dark');
  } else {
    root.classList.add('light');
    root.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
  }
};

export const useThemeStore = create<ThemeState>((set, get) => ({
  themeMode: 'system',
  effectiveTheme: 'dark',

  setThemeMode: (mode: ThemeMode) => {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage quota errors
    }

    const effective = mode === 'system' ? getSystemTheme() : mode;
    applyThemeToDOM(effective);

    set({
      themeMode: mode,
      effectiveTheme: effective,
    });
  },

  initTheme: () => {
    let savedMode: ThemeMode = 'system';
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'dark' || stored === 'light' || stored === 'system') {
        savedMode = stored as ThemeMode;
      }
    } catch {
      savedMode = 'system';
    }

    const effective = savedMode === 'system' ? getSystemTheme() : savedMode;
    applyThemeToDOM(effective);

    set({
      themeMode: savedMode,
      effectiveTheme: effective,
    });

    // Listen to OS theme changes if in 'system' mode
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleSystemChange = () => {
        if (get().themeMode === 'system') {
          const newEffective = getSystemTheme();
          applyThemeToDOM(newEffective);
          set({ effectiveTheme: newEffective });
        }
      };

      mediaQuery.removeEventListener?.('change', handleSystemChange);
      mediaQuery.addEventListener?.('change', handleSystemChange);
    }
  },
}));
