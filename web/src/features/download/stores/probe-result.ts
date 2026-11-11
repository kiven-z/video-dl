import { toast } from 'sonner';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

import { requestProbe } from '../api';
import { Probe, ProbePlaylistEntryFlat } from '../types';
import { DownloadOverrides } from '../types/download';
import { ProbeRequest } from '../types/prod';

import { getSettings } from '@/features/settings/api';
import { useSettingsStore } from '@/features/settings/stores';
import { chunk, sleep } from '@/lib/async';

/** 详情请求的批大小与批间隔：后端是单进程 yt-dlp，避免一次压满 */
const DETAIL_BATCH_SIZE = 3;
const DETAIL_BATCH_INTERVAL = 200;

interface ProbeResultState {
  loading: boolean;
  result: Probe | null;
  /** 当前下载的覆盖配置，空表示完全沿用全局配置。 */
  overrides: DownloadOverrides;
  /** 播放列表中已勾选条目的下载 URL */
  selectedUrls: string[];
  /** 详情解析失败的条目 URL，避免在重试时反复请求 */
  failedEntryUrls: string[];

  setOption: <K extends keyof DownloadOverrides>(key: K, value: DownloadOverrides[K]) => void;
  resetOverrides: () => Promise<void>;
  togglePlaylistEntry: (url: string) => void;
  selectAllPlaylistEntries: () => void;
  clearPlaylistSelection: () => void;
  invertPlaylistSelection: () => void;
  probe: (url: string) => Promise<void>;
  loadEntriesDetails: () => Promise<void>;
}

const useProbeResultStore = create<ProbeResultState>()(
  immer((set, get) => ({
    loading: false,
    result: null,
    overrides: {},
    selectedUrls: [],
    failedEntryUrls: [],

    setOption: (key, value) => {
      set((state) => {
        if (value === undefined || value === '') {
          delete state.overrides[key];

          return;
        }

        state.overrides[key] = value;
      });
    },

    resetOverrides: async () => {
      try {
        const draftSettings = await getSettings();

        useSettingsStore.setState({ draft: draftSettings });
        set((state) => {
          state.overrides = { ...draftSettings };
        });
      } catch (error) {
        toast.error(error instanceof Error ? error.message : '加载设置失败');
      }
    },

    togglePlaylistEntry: (url) => {
      set((state) => {
        const position = state.selectedUrls.indexOf(url);

        if (position === -1) {
          state.selectedUrls.push(url);

          return;
        }

        state.selectedUrls.splice(position, 1);
      });
    },

    selectAllPlaylistEntries: () => {
      set((state) => {
        if (!state.result || state.result._type === 'video') {
          return;
        }

        const urls = state.result.entries.map((entry) => entry?.url).filter((url): url is string => url != null);

        state.selectedUrls = [...new Set(urls)];
      });
    },

    clearPlaylistSelection: () => {
      set((state) => {
        state.selectedUrls = [];
      });
    },

    invertPlaylistSelection: () => {
      set((state) => {
        if (!state.result || state.result._type === 'video') {
          return;
        }

        const selected = new Set(state.selectedUrls);
        const urls = state.result.entries
          .map((entry) => entry?.url)
          .filter((url): url is string => url != null && !selected.has(url));

        state.selectedUrls = [...new Set(urls)];
      });
    },

    probe: async (url) => {
      const { overrides } = get();

      set((state) => {
        state.loading = true;
        state.failedEntryUrls = [];
      });

      const request: ProbeRequest = {
        url,
        extractFlat: 'in_playlist',
        username: overrides?.username,
        password: overrides?.password,
        cookieFile: overrides?.cookieFile,
        cookiesFromBrowser: overrides?.cookiesFromBrowser,
        videoPassword: overrides?.videoPassword,
      };

      try {
        const result = await requestProbe(request);

        set((state) => {
          state.result = result;
          state.selectedUrls = [];
        });

        // 如果是播放列表，自动触发详情加载
        if (result._type !== 'video' && result.entries.length > 0) {
          void get().loadEntriesDetails();
        }
      } finally {
        set((state) => {
          state.loading = false;
        });
      }
    },

    loadEntriesDetails: async () => {
      const { result, overrides, failedEntryUrls } = get();

      if (!result || result._type === 'video') {
        return;
      }

      // 只挑出仍是 flat 占位（详情未解析）且未失败的条目，并把真实下标带在一起
      const pending: { entry: ProbePlaylistEntryFlat; index: number }[] = [];

      result.entries.forEach((entry, index) => {
        if (entry?._type === 'url' && !failedEntryUrls.includes(entry.url)) {
          pending.push({ entry, index });
        }
      });

      for (const batch of chunk(pending, DETAIL_BATCH_SIZE)) {
        const outcomes = await Promise.allSettled(
          batch.map(({ entry }) =>
            requestProbe({
              url: entry.url,
              extractFlat: 'in_playlist',
              username: overrides?.username,
              password: overrides?.password,
              cookieFile: overrides?.cookieFile,
              cookiesFromBrowser: overrides?.cookiesFromBrowser,
              videoPassword: overrides?.videoPassword,
            })
          )
        );

        set((state) => {
          const current = state.result;

          if (!current || current._type === 'video') {
            return;
          }

          outcomes.forEach((outcome, offset) => {
            const { entry, index } = batch[offset];

            if (outcome.status === 'rejected' || outcome.value._type !== 'video') {
              state.failedEntryUrls.push(entry.url);

              return;
            }

            // 保留 flat 的页面 url，避免被视频直链 url 覆盖
            current.entries[index] = { ...outcome.value, url: entry.url };
          });
        });

        await sleep(DETAIL_BATCH_INTERVAL);
      }
    },
  }))
);

export { useProbeResultStore };
