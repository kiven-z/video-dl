import type { ApiResponse } from '@/lib/api/type';
import type { Probe } from '../types';
import type { DownloadRequest } from '../types/download';
import type { ProbeRequest } from '../types/prod';

import { api } from '@/lib/api/client';

/** 请求探测 */
async function requestProbe(body: ProbeRequest) {
  const { data } = await api.post<ApiResponse<Probe>>('/probe', body);

  return data.data;
}

/** 请求下载 */
async function requestDownload(request: DownloadRequest) {
  const { data } = await api.post<ApiResponse<void>>('/download', request);

  return data.data;
}

export { requestDownload, requestProbe };
