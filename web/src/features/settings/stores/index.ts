import type { Settings } from '../types';

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

import { getDefaultSettings, getSettings, saveSettings } from '../api';

interface SettingsState {
  draft: Settings | null;
  saving: boolean;
  load: () => Promise<void>;
  save: (data: Settings) => Promise<void>;
  restoreDefaults: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>()(
  immer((set, get) => ({
    draft: null,
    saving: false,

    load: async () => {
      set({ draft: await getSettings() });
    },

    save: async (data) => {
      if (get().saving) {
        return;
      }

      set({ saving: true });

      try {
        set({ draft: await saveSettings(data) });
      } finally {
        set({ saving: false });
      }
    },

    restoreDefaults: async () => {
      set({ draft: await getDefaultSettings() });
    },
  }))
);
