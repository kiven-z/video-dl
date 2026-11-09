import type { ApiResponse } from '@/api/type';
import type { DownloadRequest, Probe, ProbeRequest } from '../types';

import { api } from '@/api/client';

/** 请求探测 */
async function requestProbe(url: string) {
  const body: ProbeRequest = { url };
  const { data } = await api.post<ApiResponse<Probe>>('/probe', body);

  return data.data;
}

/** 请求下载 */
async function requestDownload(request: DownloadRequest) {
  const { data } = await api.post<ApiResponse<void>>('/download', request);

  return data.data;
}

export { requestDownload, requestProbe };
