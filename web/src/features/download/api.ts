import type { ApiResponse } from '@/lib/api/type';

import { api } from '@/lib/api/client';

type ExtractFlat = 'in_playlist' | 'discard_in_playlist';

interface ProbeRequest {
  url: string;
  extractFlat?: ExtractFlat;
  username?: string;
  password?: string;
  cookieFile?: string;
  cookiesFromBrowser?: string;
  videoPassword?: string;
}

interface ProbeMetadata {
  [key: string]: unknown;
}

interface DownloadOverrides {
  saveDir?: string;
  format?: string;
  mergeOutputFormat?: string;
  audioCodec?: string;
  embedThumbnail?: boolean;
  rateLimitKbps?: number;
  cookieFile?: string;
  cookiesFromBrowser?: string;
  username?: string;
  password?: string;
  videoPassword?: string;
}

interface DownloadRequest {
  urls: string[];
  overrides: DownloadOverrides;
}

/**
 * 探测 URL，同步返回 yt-dlp 元数据
 */
async function probe(body: ProbeRequest): Promise<ProbeMetadata> {
  const { data } = await api.post<ApiResponse<ProbeMetadata>>('/probe', body);

  return data.data;
}

/**
 * 按 URL 创建下载任务
 */
async function submit(body: DownloadRequest): Promise<null> {
  const { data } = await api.post<ApiResponse<null>>('/download', body);

  return data.data;
}

export { probe, submit };
export type { DownloadOverrides, DownloadRequest, ExtractFlat, ProbeMetadata, ProbeRequest };
