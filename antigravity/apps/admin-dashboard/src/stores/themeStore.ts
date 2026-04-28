'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeName =
  | 'midnight-pro'
  | 'ocean'
  | 'olive'
  | 'ruby'
  | 'aurora'
  | 'arctic';
export type ThemeMode = 'dark' | 'light';

interface ThemeStore {
  theme: ThemeName;
  mode: ThemeMode;
  setTheme: (theme: ThemeName) => void;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

function applyTheme(theme: ThemeName, mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.setAttribute('data-mode', mode);
}

export const THEME_META: Record<ThemeName, { label: string; accent: string; darkBg: string; lightBg: string }> = {
  'midnight-pro': { label: 'Midnight Pro', accent: '#D4AF37', darkBg: '#0D0D0D', lightBg: '#F8F7F4' },
  'ocean':        { label: 'Ocean',        accent: '#00B4D8', darkBg: '#0A1628', lightBg: '#F0F7FF' },
  'olive':        { label: 'Olive',        accent: '#7CAF50', darkBg: '#141A0E', lightBg: '#F5F2EB' },
  'ruby':         { label: 'Ruby',         accent: '#E74C3C', darkBg: '#1A0A0A', lightBg: '#FFF5F5' },
  'aurora':       { label: 'Aurora',       accent: '#A855F7', darkBg: '#0F0A1E', lightBg: '#FAF5FF' },
  'arctic':       { label: 'Arctic',       accent: '#4A9EDB', darkBg: '#0E1621', lightBg: '#F7F9FC' },
};

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: 'midnight-pro',
      mode: 'dark',
      setTheme: (theme) => {
        applyTheme(theme, get().mode);
        set({ theme });
      },
      setMode: (mode) => {
        applyTheme(get().theme, mode);
        set({ mode });
      },
      toggleMode: () => {
        const newMode = get().mode === 'dark' ? 'light' : 'dark';
        applyTheme(get().theme, newMode);
        set({ mode: newMode });
      },
    }),
    {
      name: 'antigravity-theme',
      onRehydrateStorage: () => (state) => {
        if (state) applyTheme(state.theme, state.mode);
      },
    }
  )
);
