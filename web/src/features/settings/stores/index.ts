import type { DownloadOptions, Settings } from '../types';

import { create } from 'zustand';

import { getDefaultSettings, getSettings, saveSettings } from '../api';

interface SettingsState {
  draft: Settings | null;
  saving: boolean;
  load: () => Promise<void>;
  save: () => Promise<void>;
  restoreDefaults: () => Promise<void>;
  patch: (patch: Partial<Settings>) => void;
  patchOptions: (patch: Partial<DownloadOptions>) => void;
}

export const useSettingsStore = create<SettingsState>()((set, get) => ({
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

  patch: (patch) => {
    const draft = get().draft;

    if (!draft) {
      return;
    }

    set({ draft: { ...draft, ...patch } });
  },

  patchOptions: (patch) => {
    const draft = get().draft;

    if (!draft) {
      return;
    }

    set({
      draft: {
        ...draft,
        options: { ...draft.options, ...patch },
      },
    });
  },
}));
