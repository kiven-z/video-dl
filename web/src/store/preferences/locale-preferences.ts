import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { i18n } from '@/app/i18n';
import { APP_CONFIG } from '@/config/app-config';

const LOCALE_SET = new Set<string>(APP_CONFIG.locales.map((item) => item.locale));

interface LocalePreferencesState {
  /** UI locale */
  locale: string;
  /** Set the UI locale */
  setLocale: (value: string) => void;
  /** Apply the locale to i18n and the DOM */
  applyToDom: () => void;
}

/** Locale preference (ui.locale) */
export const useLocalePreferencesStore = create<LocalePreferencesState>()(
  persist(
    (set, get) => ({
      locale: APP_CONFIG.locales[0].locale,

      setLocale: (value) => {
        if (!LOCALE_SET.has(value)) {
          return;
        }

        set({ locale: value });
        get().applyToDom();
      },

      applyToDom: () => {
        const { locale } = get();

        void i18n.changeLanguage(locale).then(() => {
          document.title = i18n.t('app.name');
        });
        document.documentElement.lang = locale;
      },
    }),
    {
      name: 'ui.locale',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ locale: state.locale }),
    }
  )
);
