import type { SettingsDraft } from '../types';

import { create } from 'zustand';

import { DEFAULT_SETTINGS } from '../types';
import { getSettings, saveSettings } from '../api';

interface SettingsState {
  draft: SettingsDraft;
  status: boolean;
  load: () => Promise<void>;
  save: () => Promise<void>;
  reset: () => void;
  patch: (patch: Partial<SettingsDraft>) => void;
}

export const useSettingsStore = create<SettingsState>()((set, get) => ({
  draft: { ...DEFAULT_SETTINGS },
  status: false,

  load: async () => {
    set({ status: true });

    try {
      set({ draft: await getSettings() });
    } finally {
      set({ status: false });
    }
  },

  save: async () => {
    if (get().status) {
      return;
    }

    set({ status: true });

    try {
      await saveSettings(get().draft);
    } finally {
      set({ status: false });
    }
  },

  reset: () => {
    set({ draft: { ...DEFAULT_SETTINGS } });
  },

  patch: (patch) => {
    set((state) => ({
      draft: { ...state.draft, ...patch },
    }));
  },
}));
