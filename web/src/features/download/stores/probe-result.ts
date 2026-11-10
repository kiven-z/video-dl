import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

import { requestProbe } from '../api';
import { DownloadOverrides, Probe } from '../types';

/**
 * 提取播放列表条目的所有有效 playlist_index
 * @param result - 探测结果
 * @returns 播放列表条目的 playlist_index 数组（过滤掉空值）
 */
function extractPlaylistIndexes(result: Probe | null): number[] {
  if (result == null || result._type === 'video') {
    return [];
  }

  return result.entries.map((entry) => entry.playlist_index).filter((idx): idx is number => idx != null);
}

interface ProbeResultState {
  webpageUrl: string;
  loading: boolean;
  result: Probe | null;
  /** 当前下载的覆盖配置，空表示完全沿用全局配置。 */
  overrides: DownloadOverrides;
  /** 播放列表中已勾选的条目的 playlist_index 集合，用于传递给 yt-dlp */
  selectedPlaylistIndexes: number[];

  setWebpageUrl: (url: string) => void;
  setOption: <K extends keyof DownloadOverrides>(key: K, value: DownloadOverrides[K]) => void;
  resetOverrides: () => void;
  togglePlaylistEntry: (playlistIndex: number) => void;
  selectAllPlaylistEntries: () => void;
  clearPlaylistSelection: () => void;
  invertPlaylistSelection: () => void;
  probe: (url: string) => Promise<void>;
}

const useProbeResultStore = create<ProbeResultState>()(
  immer((set) => ({
    webpageUrl: '',
    loading: false,
    result: null,
    overrides: {},
    selectedPlaylistIndexes: [],

    setWebpageUrl: (url) => {
      set((state) => {
        state.webpageUrl = url;
      });
    },

    setOption: (key, value) => {
      set((state) => {
        if (value === undefined || value === '') {
          delete state.overrides[key];

          return;
        }

        state.overrides[key] = value;
      });
    },

    resetOverrides: () => {
      set((state) => {
        state.overrides = {};
      });
    },

    togglePlaylistEntry: (playlistIndex) => {
      set((state) => {
        const position = state.selectedPlaylistIndexes.indexOf(playlistIndex);

        if (position === -1) {
          state.selectedPlaylistIndexes.push(playlistIndex);

          return;
        }

        state.selectedPlaylistIndexes.splice(position, 1);
      });
    },

    selectAllPlaylistEntries: () => {
      set((state) => {
        state.selectedPlaylistIndexes = extractPlaylistIndexes(state.result);
      });
    },

    clearPlaylistSelection: () => {
      set((state) => {
        state.selectedPlaylistIndexes = [];
      });
    },

    invertPlaylistSelection: () => {
      set((state) => {
        const selected = new Set(state.selectedPlaylistIndexes);

        state.selectedPlaylistIndexes = extractPlaylistIndexes(state.result).filter((index) => !selected.has(index));
      });
    },

    probe: async (url) => {
      set((state) => {
        state.loading = true;
      });

      try {
        const result = await requestProbe(url);

        set((state) => {
          state.result = result;
          state.selectedPlaylistIndexes = extractPlaylistIndexes(result);
        });
      } finally {
        set((state) => {
          state.loading = false;
        });
      }
    },
  }))
);

export { useProbeResultStore };
