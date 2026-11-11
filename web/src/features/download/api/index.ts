import type { ApiResponse } from '@/lib/api/type';
import type { DownloadOverrides, DownloadRequest, Probe, ProbeRequest } from '../types';

import { api } from '@/lib/api/client';

/** 请求探测 */
async function requestProbe(url: string, overrides?: DownloadOverrides, extractFlat?: ProbeRequest['extractFlat']) {
  const body: ProbeRequest = {
    url,
    extractFlat,
    username: overrides?.username || undefined,
    password: overrides?.password || undefined,
    cookieFile: overrides?.cookieFile || undefined,
    cookiesFromBrowser: overrides?.cookiesFromBrowser === 'none' ? undefined : overrides?.cookiesFromBrowser,
    videoPassword: overrides?.videoPassword || undefined,
  };
  const { data } = await api.post<ApiResponse<Probe>>('/probe', body);

  return data.data;
}

/** 请求下载 */
async function requestDownload(request: DownloadRequest) {
  const { data } = await api.post<ApiResponse<void>>('/download', request);

  return data.data;
}

export { requestDownload, requestProbe };
