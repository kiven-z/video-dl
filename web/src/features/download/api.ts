import type { ApiResponse } from '@/lib/api/type';
import type { ProbeRequest, ProbeResult } from '@/features/download/types/probe';

import { api } from '@/lib/api/client';

interface DownloadRequest {
  urls: string[];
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

/**
 * 探测 URL，同步返回 yt-dlp 元数据
 */
async function probe(body: ProbeRequest): Promise<ProbeResult> {
  const { data } = await api.post<ApiResponse<ProbeResult>>('/probe', body);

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
export type { DownloadRequest, ProbeRequest, ProbeResult };
