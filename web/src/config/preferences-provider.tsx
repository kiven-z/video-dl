import type { ReactNode } from 'react';
import type { Preferences } from './type';

import { createContext, use, useCallback, useEffect, useMemo, useState } from 'react';

import { DEFAULT_PREFERENCES } from './app-config';
import { clearPreferences, readPreferences, writePreferences } from './preferences-storage';

import { i18n } from '@/app/i18n';

interface PreferencesContextValue {
  preferences: Preferences;
  resolvedTheme: 'light' | 'dark';
  updatePreferences: (patch: Partial<Preferences>) => void;
  resetPreferences: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(() => readPreferences());
  const [osPrefersDark, setOsPrefersDark] = useState(
    () => globalThis.matchMedia?.('(prefers-color-scheme: dark)')?.matches ?? false
  );

  useEffect(() => {
    const mediaQueryList = globalThis.matchMedia?.('(prefers-color-scheme: dark)');

    if (!mediaQueryList) {
      return;
    }

    const handleChange = (event: MediaQueryListEvent) => {
      setOsPrefersDark(event.matches);
    };

    setOsPrefersDark(mediaQueryList.matches);
    mediaQueryList.addEventListener('change', handleChange);

    return () => {
      mediaQueryList.removeEventListener('change', handleChange);
    };
  }, []);

  const dark = preferences.colorScheme === 'system' ? osPrefersDark : preferences.colorScheme === 'dark';
  const resolvedTheme: 'light' | 'dark' = dark ? 'dark' : 'light';

  useEffect(() => {
    const html = document.documentElement;

    html.classList.toggle('dark', dark);
    html.classList.toggle('light', !dark);
    html.setAttribute('data-theme', resolvedTheme);
  }, [dark, resolvedTheme]);

  useEffect(() => {
    document.documentElement.dir = preferences.direction;
  }, [preferences.direction]);

  useEffect(() => {
    const html = document.documentElement;

    html.classList.toggle('html-grey', preferences.grey);
    html.classList.toggle('html-weakness', preferences.weak);
  }, [preferences.grey, preferences.weak]);

  useEffect(() => {
    void i18n.changeLanguage(preferences.locale).then(() => {
      document.title = i18n.t('app.name');
    });
    document.documentElement.lang = preferences.locale;
  }, [preferences.locale]);

  const updatePreferences = useCallback((patch: Partial<Preferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch };

      writePreferences(next);

      return next;
    });
  }, []);

  const resetPreferences = useCallback(() => {
    clearPreferences();
    setPreferences(DEFAULT_PREFERENCES);
  }, []);

  const value = useMemo(
    () => ({ preferences, resolvedTheme, updatePreferences, resetPreferences }),
    [preferences, resolvedTheme, updatePreferences, resetPreferences]
  );

  return <PreferencesContext value={value}>{children}</PreferencesContext>;
}

export function usePreferences(): PreferencesContextValue {
  const ctx = use(PreferencesContext);

  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }

  return ctx;
}

export { PreferencesContext };
export type { PreferencesContextValue };
