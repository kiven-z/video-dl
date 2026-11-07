import type { DownloadOptions, Settings } from '../types';

import { create } from 'zustand';

import { getDefaultSettings, getSettings, saveSettings } from '../api';
import { EMPTY_SETTINGS } from '../constants';

interface SettingsState {
  draft: Settings;
  saving: boolean;
  load: () => Promise<void>;
  save: () => Promise<void>;
  restoreDefaults: () => Promise<void>;
  patch: (patch: Partial<Settings>) => void;
  patchOptions: (patch: Partial<DownloadOptions>) => void;
}

export const useSettingsStore = create<SettingsState>()((set, get) => ({
  draft: EMPTY_SETTINGS,
  saving: false,

  load: async () => {
    set({ draft: await getSettings() });
  },

  save: async () => {
    if (get().saving) {
      return;
    }

    set({ saving: true });

    try {
      set({ draft: await saveSettings(get().draft) });
    } finally {
      set({ saving: false });
    }
  },

  restoreDefaults: async () => {
    set({ draft: await getDefaultSettings() });
  },

  patch: (patch) => {
    set((state) => ({ draft: { ...state.draft, ...patch } }));
  },

  patchOptions: (patch) => {
    set((state) => ({
      draft: {
        ...state.draft,
        options: { ...state.draft.options, ...patch },
      },
    }));
  },
}));
