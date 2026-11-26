import { toast } from 'sonner';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

import { requestProbe } from '../api';
import { DownloadOverrides } from '../types/download';
import { ProbeResult } from '../types/probe';

import { i18n } from '@/app/i18n';
import { getSettings } from '@/features/settings/api';
import { useSettingsStore } from '@/features/settings/stores';
import { chunk, sleep } from '@/lib/async';

/** 详情请求的批大小与批间隔：后端是单进程 yt-dlp，避免一次压满 */
const DETAIL_BATCH_SIZE = 3;
const DETAIL_BATCH_INTERVAL = 200;

interface ProbeResultState {
  loading: boolean;
  result: ProbeResult | null;
  /** 当前下载的覆盖配置，空表示完全沿用全局配置。 */
  overrides: DownloadOverrides;
  /** 播放列表中已勾选条目的下载 URL */
  selectedUrls: string[];
  /** 详情解析失败的条目 URL，避免在重试时反复请求 */
  failedEntryUrls: string[];

  setOption: (key: keyof DownloadOverrides, value?: string | number | boolean) => void;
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

        Object.assign(state.overrides, { [key]: value });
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
        toast.error(error instanceof Error ? error.message : i18n.t('action.loadFailed'));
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
        const urls = (state.result?.entries ?? [])
          .map((entry) => entry?.url)
          .filter((url): url is string => url != null);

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
        const selected = new Set(state.selectedUrls);
        const urls = (state.result?.entries ?? [])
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

      try {
        const result = await requestProbe({
          url,
          extractFlat: 'in_playlist',
          username: overrides.username,
          password: overrides.password,
          cookieFile: overrides.cookieFile,
          cookiesFromBrowser: overrides.cookiesFromBrowser,
          videoPassword: overrides.videoPassword,
        });

        set((state) => {
          state.result = result;
          state.selectedUrls = [];
        });

        if ((result.entries?.length ?? 0) > 0) {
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

      if ((result?.entries?.length ?? 0) === 0) {
        return;
      }

      const pending: { url: string; index: number }[] = [];

      result?.entries?.forEach((entry, index) => {
        if (entry?._type === 'url' && entry.url != null && !failedEntryUrls.includes(entry.url)) {
          pending.push({ url: entry.url, index });
        }
      });

      for (const batch of chunk(pending, DETAIL_BATCH_SIZE)) {
        const outcomes = await Promise.allSettled(
          batch.map(({ url }) =>
            requestProbe({
              url,
              extractFlat: 'in_playlist',
              username: overrides.username,
              password: overrides.password,
              cookieFile: overrides.cookieFile,
              cookiesFromBrowser: overrides.cookiesFromBrowser,
              videoPassword: overrides.videoPassword,
            })
          )
        );

        set((state) => {
          const entries = state.result?.entries;

          if (!entries?.length) {
            return;
          }

          outcomes.forEach((outcome, offset) => {
            const { url, index } = batch[offset];

            if (outcome.status === 'rejected' || outcome.value._type === 'url') {
              state.failedEntryUrls.push(url);

              return;
            }

            // 保留 flat 的页面 url，避免被视频直链 url 覆盖
            entries[index] = { ...outcome.value, url };
          });
        });

        await sleep(DETAIL_BATCH_INTERVAL);
      }
    },
  }))
);

export { useProbeResultStore };
