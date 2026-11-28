import type { ApiResponse } from '@/lib/api/type';

import { api } from '@/lib/api/client';

interface Settings {
  // ---------- 单次下载可覆盖字段 ----------
  saveDir: string;
  format: string;
  mergeOutputFormat: string;
  audioCodec: string;
  embedThumbnail: boolean;
  rateLimitKbps: number;
  cookieFile: string;
  cookiesFromBrowser: string;
  username: string;
  password: string;
  videoPassword: string;

  // ---------- 全部站点共用字段 ----------
  includeAutoSubtitles: boolean;
  embedSubtitles: boolean;
  subtitleLangs: string;
  tempDir: string;
  outputTemplate: string;
  archiveFile: string;
  concurrentTasks: number;
  concurrentFragments: number;
  ffmpegPath: string;
  denoPath: string;
  nodePath: string;
  bunPath: string;
  quickjsPath: string;
  proxy: string;
}

/**
 * 加载服务器设置
 */
async function getSettings(): Promise<Settings> {
  const { data } = await api.get<ApiResponse<Settings>>('/settings');

  return data.data;
}

/**
 * 加载服务器默认设置
 */
async function getDefaultSettings(): Promise<Settings> {
  const { data } = await api.get<ApiResponse<Settings>>('/settings/defaults');

  return data.data;
}

/**
 * 保存设置到服务器
 * @param body 设置对象
 * @returns 保存后的设置对象
 */
async function saveSettings(body: Settings): Promise<Settings> {
  const { data } = await api.put<ApiResponse<Settings>>('/settings', body);

  return data.data;
}

/**
 * 将服务器设置重置为默认值
 */
async function updateDefaultSettings() {
  const { data } = await api.put<ApiResponse<null>>('/settings/defaults');

  return data.data;
}

export { getDefaultSettings, getSettings, saveSettings, updateDefaultSettings };
export type { Settings };
