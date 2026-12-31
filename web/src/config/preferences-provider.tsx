import type { ReactNode } from 'react';
import type { Preferences } from './type';

import { createContext, use, useCallback, useEffect, useMemo, useState } from 'react';

import { DEFAULT_PREFERENCES } from './app-config';
import { clearPreferences, readPreferences, writePreferences } from './preferences-storage';

interface PreferencesContextValue {
  preferences: Preferences;
  updatePreferences: (patch: Partial<Preferences>) => void;
  resetPreferences: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(() => readPreferences());

  useEffect(() => {
    document.documentElement.dir = preferences.direction;
  }, [preferences.direction]);

  useEffect(() => {
    const html = document.documentElement;

    html.classList.toggle('html-grey', preferences.grey);
    html.classList.toggle('html-weakness', preferences.weak);
  }, [preferences.grey, preferences.weak]);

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
    () => ({ preferences, updatePreferences, resetPreferences }),
    [preferences, updatePreferences, resetPreferences]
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
