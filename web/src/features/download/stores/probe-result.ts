import { create } from 'zustand';

import { requestProbe } from '../api';
import { DownloadRequest, Probe } from '../types';
import { createDownloadRequest } from '../utils/settings-mapper.ts';

import { useSettingsStore } from '@/features/settings/stores';

interface ProbeResultState {
  webpageUrl: string;
  result: Probe | null;
  downloadRequest: DownloadRequest | null;
  setWebpageUrl: (url: string) => void;
  setDownloadRequest: (request: DownloadRequest) => void;
  updateOverrides: (overrides: Partial<DownloadRequest['ydl_opts']>) => void;
  resetToGlobalConfig: () => void;
  probe: (url: string) => Promise<void>;
}

const useProbeResultStore = create<ProbeResultState>((set, get) => ({
  webpageUrl: '',
  result: null,
  downloadRequest: null,

  setWebpageUrl: (url: string) => {
    set({ webpageUrl: url });
  },

  setDownloadRequest: (request: DownloadRequest) => {
    set({ downloadRequest: request });
  },

  probe: async (url: string) => {
    const result = await requestProbe(url);
    const settings = useSettingsStore.getState().draft;
    const downloadRequest = createDownloadRequest(url, settings);

    set({ result, downloadRequest });
  },

  updateOverrides: (overrides) => {
    set((state) => {
      if (!state.downloadRequest) {
        return state;
      }

      return {
        downloadRequest: {
          ...state.downloadRequest,
          ydl_opts: {
            ...state.downloadRequest.ydl_opts,
            ...overrides,
          },
        },
      };
    });
  },

  resetToGlobalConfig: () => {
    const state = get();

    if (!state.downloadRequest) {
      return;
    }
    const settings = useSettingsStore.getState().draft;
    const url = state.downloadRequest.url;
    const resetRequest = createDownloadRequest(url, settings);

    set({ downloadRequest: resetRequest });
  },
}));

export { useProbeResultStore };
