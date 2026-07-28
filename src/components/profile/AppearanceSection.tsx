import React from 'react';
import { useThemeStore, type ThemeMode } from '@/store/themeStore';
import { useUIStore } from '@/store/uiStore';

export const AppearanceSection: React.FC = () => {
  const themeMode = useThemeStore((state) => state.themeMode);
  const setThemeMode = useThemeStore((state) => state.setThemeMode);
  const effectiveTheme = useThemeStore((state) => state.effectiveTheme);
  const showToast = useUIStore((state) => state.showToast);

  const handleSelect = (mode: ThemeMode) => {
    if (mode === themeMode) return;
    setThemeMode(mode);

    const labels: Record<ThemeMode, string> = {
      dark: 'Dark Mode applied',
      light: 'Light Mode applied',
      system: 'System Default theme applied',
    };
    showToast(labels[mode], 'success');
  };

  const modes: { id: ThemeMode; label: string; icon: string }[] = [
    { id: 'dark', label: 'Dark', icon: 'dark_mode' },
    { id: 'light', label: 'Light', icon: 'light_mode' },
    { id: 'system', label: 'System', icon: 'desktop_windows' },
  ];

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6 border border-outline-variant/30 space-y-4 shadow-md">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-lg">palette</span>
          </div>
          <div>
            <h3 className="font-display text-heading-sm text-on-surface uppercase tracking-wider">
              Appearance
            </h3>
            <p className="text-on-surface-variant text-body-sm">
              Theme mode preferences
            </p>
          </div>
        </div>

        {/* Current Active Indicator Pill */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[11px] font-semibold">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="capitalize">
            {themeMode === 'system' ? `System (${effectiveTheme})` : themeMode}
          </span>
        </div>
      </div>

      {/* Segmented Control Pill */}
      <div className="bg-surface-container-low/80 p-1.5 rounded-xl border border-outline-variant/30 grid grid-cols-3 gap-1.5">
        {modes.map((mode) => {
          const isActive = themeMode === mode.id;
          return (
            <button
              key={mode.id}
              onClick={() => handleSelect(mode.id)}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold tracking-wide transition-all duration-300 ${
                isActive
                  ? 'bg-primary text-on-primary shadow-sm font-bold scale-[1.02]'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
              }`}
            >
              <span className="material-symbols-outlined text-base">
                {mode.icon}
              </span>
              <span>{mode.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AppearanceSection;
