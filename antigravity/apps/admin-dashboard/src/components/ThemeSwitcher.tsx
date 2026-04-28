'use client';
import { useThemeStore, THEME_META, type ThemeName } from '@/stores/themeStore';
import { Moon, Sun } from 'lucide-react';

export function ThemeSwitcher() {
  const { theme, mode, setTheme, toggleMode } = useThemeStore();

  return (
    <div className="flex items-center gap-3 px-3 py-2">
      {/* Theme swatches */}
      <div className="flex items-center gap-1.5">
        {(Object.keys(THEME_META) as ThemeName[]).map((t) => {
          const meta = THEME_META[t];
          const isActive = theme === t;
          return (
            <button
              key={t}
              title={meta.label}
              onClick={() => setTheme(t)}
              className="relative w-5 h-5 rounded-full transition-transform hover:scale-110 focus:outline-none"
              style={{ backgroundColor: meta.accent }}
            >
              {isActive && (
                <span
                  className="absolute inset-0 rounded-full ring-2 ring-offset-2"
                  style={{
                    boxShadow: `0 0 0 2px var(--color-bg), 0 0 0 3px ${meta.accent}`,
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Mode toggle */}
      <button
        onClick={toggleMode}
        title={mode === 'dark' ? 'Switch to light' : 'Switch to dark'}
        className="p-1.5 rounded-lg transition-colors hover:bg-[var(--color-sidebar-hover)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
      >
        {mode === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
      </button>
    </div>
  );
}
