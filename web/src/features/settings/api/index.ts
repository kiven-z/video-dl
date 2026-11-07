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
 * Load settings from the server
 * @returns SettingsDraft
 */
async function getSettings(): Promise<SettingsDraft> {
  const { data } = await api.get<ApiResponse<SettingsDraft>>('/settings');

  return data.data;
}

/**
 * Save settings to the server
 * @param body Settings to save
 */
async function saveSettings(body: SettingsDraft): Promise<void> {
  await api.post('/settings', body);
}

/**
 * Pick a directory
 * @returns Path of the selected directory
 */
async function pickDirectory(): Promise<string | null> {
  const { data } = await api.post<ApiResponse<PickedPath>>('/settings/pick-directory', null, {
    timeout: 0,
  });

  return data.data.path;
}

/**
 * Pick a file
 * @returns Path of the selected file
 */
async function pickFile(): Promise<string | null> {
  const { data } = await api.post<ApiResponse<PickedPath>>('/settings/pick-file', null, {
    timeout: 0,
  });

  return data.data.path;
}

/**
 * Probe the ffmpeg version
 * @param path Path of the ffmpeg executable
 * @returns Version of the ffmpeg executable
 */
async function detectFfmpeg(path: string): Promise<string> {
  const { data } = await api.post<ApiResponse<FfmpegDetection>>('/settings/ffmpeg/detect', { path });

  return data.data.version;
}

export { detectFfmpeg, getSettings, pickDirectory, pickFile, saveSettings };
