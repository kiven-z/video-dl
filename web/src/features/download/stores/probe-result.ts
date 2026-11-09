import { create } from 'zustand';

import { requestProbe } from '../api';
import { DownloadRequest, Probe } from '../types';

type FormatPatch = Partial<DownloadRequest['output']['format']>;

interface ProbeResultState {
  result: Probe | null;
  downloadRequest: DownloadRequest | null;
  patchFormat: (patch: FormatPatch) => void;
  probe: (url: string) => Promise<void>;
}

const useProbeResultStore = create<ProbeResultState>((set) => ({
  result: null,
  downloadRequest: {
    url: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',

    output: {
      kind: 'video', // 'video' | 'audio'
      format: {
        type: 'auto', // 'auto' | 'exact'
        maxHeight: 1080, // null 表示不限制分辨率
        preferVcodec: 'h264', // 'h264' | 'h265' | 'vp9' | 'av01' | null
      },
      container: 'mp4', // 'mp4' | 'mkv' | 'webm'
    },

    subtitles: {
      enabled: true,
      languages: ['zh-Hans', 'zh.*', 'en'],
      includeAuto: false, // 是否包含站点自动生成的字幕
      embed: true, // true 时把字幕嵌入视频，不保留单独的字幕文件
    },

    embedThumbnail: true,
    embedMetadata: true,

    playlist: {
      enabled: false, // false 表示 URL 带列表参数时只下载当前视频
      items: null, // 例如 '1:5' 或 '1,3,7'，enabled 为 true 时才生效
    },
  },

  patchFormat: (patch) => {
    set((state) => {
      if (!state.downloadRequest) {
        return state;
      }

      return {
        downloadRequest: {
          ...state.downloadRequest,
          output: {
            ...state.downloadRequest.output,
            format: {
              ...state.downloadRequest.output.format,
              ...patch,
            },
          },
        },
      };
    });
  },

  probe: async (url: string) => {
    const result = await requestProbe(url);

    set({ result });
  },
}));

export { useProbeResultStore };
