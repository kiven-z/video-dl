import type { Settings } from '../types';

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

import { getDefaultSettings, getSettings, saveSettings } from '../api';

interface SettingsState {
  draft: Settings | null;
  saving: boolean;
  load: () => Promise<void>;
  save: () => Promise<void>;
  restoreDefaults: () => Promise<void>;
  patch: (patch: Partial<Settings>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  immer((set, get) => ({
    draft: null,
    saving: false,

    load: async () => {
      set({ draft: await getSettings() });
    },

    save: async () => {
      const draft = get().draft;

      if (!draft || get().saving) {
        return;
      }

      set({ saving: true });

      try {
        set({ draft: await saveSettings(draft) });
      } finally {
        set({ saving: false });
      }
    },

    restoreDefaults: async () => {
      set({ draft: await getDefaultSettings() });
    },

    patch: (values) => {
      set((state) => {
        if (!state.draft) {
          return;
        }

        Object.assign(state.draft, values);
      });
    },
  }))
);
