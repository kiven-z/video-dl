import type { ApiResponse } from '@/api/type';
import type { SettingsDraft } from '../types';

import { api } from '@/api/client';

interface PickedPath {
  path: string | null;
}

interface FfmpegDetection {
  version: string;
}

/**
 * 从服务端读取设置
 * @returns SettingsDraft
 */
async function getSettings(): Promise<SettingsDraft> {
  const { data } = await api.get<ApiResponse<SettingsDraft>>('/settings');

  return data.data;
}

/**
 * 把设置保存到服务端
 * @param body 要保存的设置
 */
async function saveSettings(body: SettingsDraft): Promise<void> {
  await api.post('/settings', body);
}

/**
 * 选择目录
 * @returns 所选目录的路径
 */
async function pickDirectory(): Promise<string | null> {
  const { data } = await api.post<ApiResponse<PickedPath>>('/settings/pick-directory', null, {
    timeout: 0,
  });

  return data.data.path;
}

/**
 * 选择文件
 * @returns 所选文件的路径
 */
async function pickFile(): Promise<string | null> {
  const { data } = await api.post<ApiResponse<PickedPath>>('/settings/pick-file', null, {
    timeout: 0,
  });

  return data.data.path;
}

/**
 * 探测 ffmpeg 版本
 * @param path ffmpeg 可执行文件的路径
 * @returns ffmpeg 可执行文件的版本
 */
async function detectFfmpeg(path: string): Promise<string> {
  const { data } = await api.post<ApiResponse<FfmpegDetection>>('/settings/ffmpeg/detect', { path });

  return data.data.version;
}

export { detectFfmpeg, getSettings, pickDirectory, pickFile, saveSettings };
