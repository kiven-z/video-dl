import type { ApiResponse } from '@/api/type';

import { create } from 'zustand';

import { DEFAULT_SETTINGS, type SettingsDraft } from './types';

import { api } from '@/api/client';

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
      const { data } = await api.get<ApiResponse<SettingsDraft>>('/settings');

      set({ draft: data.data });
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
      await api.post('/settings', get().draft);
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
