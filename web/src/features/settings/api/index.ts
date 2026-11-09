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
 * @param body Settings to save
 * @returns Settings stored by the server
 */
async function saveSettings(body: Settings): Promise<Settings> {
  const { data } = await api.put<ApiResponse<Settings>>('/settings', body);

  return data.data;
}

/**
 * 选择一个目录
 * @returns Path of the selected directory
 */
async function pickDirectory(): Promise<string | null> {
  const { data } = await api.post<ApiResponse<PickedPath>>('/settings/pick-directory', null, {
    timeout: 0,
  });

  return data.data.path;
}

/**
 * 选择一个文件
 * @returns Path of the selected file
 */
async function pickFile(): Promise<string | null> {
  const { data } = await api.post<ApiResponse<PickedPath>>('/settings/pick-file', null, {
    timeout: 0,
  });

  return data.data.path;
}

/**
 * 探测 ffmpeg 可执行文件
 * @param path ffmpeg 可执行文件的路径。空则搜索 PATH。
 * @returns 解析后的路径和版本
 */
async function detectFfmpeg(path: string): Promise<FfmpegDetection> {
  const { data } = await api.post<ApiResponse<FfmpegDetection>>('/settings/ffmpeg/detect', { path });

  return data.data;
}

export { detectFfmpeg, getDefaultSettings, getSettings, pickDirectory, pickFile, saveSettings };
