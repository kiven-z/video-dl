import type { ApiResponse } from '@/api/type';
import type { Settings } from '../types';

import { api } from '@/api/client';

interface PickedPath {
  path: string | null;
}

interface FfmpegDetection {
  path: string;
  version: string;
}

/**
 * Load settings from the server.
 */
async function getSettings(): Promise<Settings> {
  const { data } = await api.get<ApiResponse<Settings>>('/settings');

  return data.data;
}

/**
 * Load the server default settings without saving them.
 */
async function getDefaultSettings(): Promise<Settings> {
  const { data } = await api.get<ApiResponse<Settings>>('/settings/defaults');

  return data.data;
}

/**
 * Save settings to the server.
 * @param body Settings to save
 * @returns Settings stored by the server
 */
async function saveSettings(body: Settings): Promise<Settings> {
  const { data } = await api.put<ApiResponse<Settings>>('/settings', body);

  return data.data;
}

/**
 * Pick a directory.
 * @returns Path of the selected directory
 */
async function pickDirectory(): Promise<string | null> {
  const { data } = await api.post<ApiResponse<PickedPath>>('/settings/pick-directory', null, {
    timeout: 0,
  });

  return data.data.path;
}

/**
 * Pick a file.
 * @returns Path of the selected file
 */
async function pickFile(): Promise<string | null> {
  const { data } = await api.post<ApiResponse<PickedPath>>('/settings/pick-file', null, {
    timeout: 0,
  });

  return data.data.path;
}

/**
 * Probe the ffmpeg executable.
 * @param path Path of the ffmpeg executable. Empty searches PATH.
 * @returns Resolved path and version
 */
async function detectFfmpeg(path: string): Promise<FfmpegDetection> {
  const { data } = await api.post<ApiResponse<FfmpegDetection>>('/settings/ffmpeg/detect', { path });

  return data.data;
}

export { detectFfmpeg, getDefaultSettings, getSettings, pickDirectory, pickFile, saveSettings };
