import type { ApiResponse } from '@/lib/api/type';
import type { FfmpegDetection, Settings } from '../types';

import { api } from '@/lib/api/client';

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
 * 选择一个目录
 * @returns 选择的目录路径
 */
async function pickDirectory(): Promise<string | null> {
  const { data } = await api.post<ApiResponse<string | null>>('/settings/pick-directory', null, {
    timeout: 0,
  });

  return data.data;
}

/**
 * 选择一个文件
 * @returns 选择的文件路径
 */
async function pickFile(): Promise<string | null> {
  const { data } = await api.post<ApiResponse<string | null>>('/settings/pick-file', null, {
    timeout: 0,
  });

  return data.data;
}

/**
 * 探测 ffmpeg 可执行文件
 * @param path ffmpeg 可执行文件的路径。空则搜索 PATH。
 * @returns 解析后的路径和版本
 */
async function detectFfmpeg(path: string): Promise<FfmpegDetection> {
  const { data } = await api.post<ApiResponse<FfmpegDetection>>('/settings/ffmpeg/detect', null, {
    params: { path },
  });

  return data.data;
}

export { detectFfmpeg, getDefaultSettings, getSettings, pickDirectory, pickFile, saveSettings };
