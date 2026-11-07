import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { APP_CONFIG } from '@/config/app-config';

const COLOR_SCHEMES = new Set(APP_CONFIG.themes.map((item) => item.id));

let stopSystemThemeWatch: (() => void) | null = null;

interface ThemePreferencesState {
  /** Color scheme: light / dark / follow the system */
  colorScheme: string;
  /** Whether the OS prefers dark (runtime signal, not persisted) */
  osPrefersDark: boolean;
  /** Set the color scheme */
  setColorScheme: (value: string) => void;
  /** Apply the theme to the DOM */
  applyToDom: () => void;
  /** Listen to prefers-color-scheme (idempotent) */
  startSystemThemeWatch: () => () => void;
}

/** Theme preference (ui.theme) */
export const useThemePreferencesStore = create<ThemePreferencesState>()(
  persist(
    (set, get) => ({
      colorScheme: APP_CONFIG.defaultColorScheme,
      osPrefersDark: globalThis.matchMedia?.('(prefers-color-scheme: dark)')?.matches ?? false,

      setColorScheme: (value) => {
        if (!COLOR_SCHEMES.has(value)) {
          return;
        }

        set({ colorScheme: value });
        get().applyToDom();
      },

      applyToDom: () => {
        const { colorScheme, osPrefersDark } = get();

        const dark = colorScheme === 'system' ? osPrefersDark : colorScheme === 'dark';
        const resolved = dark ? 'dark' : 'light';
        const html = document.documentElement;

        html.classList.toggle('dark', dark);
        html.classList.toggle('light', !dark);
        html.setAttribute('data-theme', resolved);
      },

      startSystemThemeWatch: () => {
        if (stopSystemThemeWatch) {
          return stopSystemThemeWatch;
        }

        const applyOsPrefersDark = (event: MediaQueryList | MediaQueryListEvent) => {
          set({ osPrefersDark: event.matches });

          if (get().colorScheme === 'system') {
            get().applyToDom();
          }
        };

        const mediaQueryList = globalThis.matchMedia('(prefers-color-scheme: dark)');

        applyOsPrefersDark(mediaQueryList);
        mediaQueryList.addEventListener('change', applyOsPrefersDark);

        stopSystemThemeWatch = () => {
          mediaQueryList.removeEventListener('change', applyOsPrefersDark);
          stopSystemThemeWatch = null;
        };

        return stopSystemThemeWatch;
      },
    }),
    {
      name: 'ui.theme',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ colorScheme: state.colorScheme }),
    }
  )
);
