import type { ApiResponse } from '@/api/type';
import type { Probe, ProbeRequest } from '../types';

import { api } from '@/api/client';

async function requestProbe(url: string): Promise<Probe> {
  const body: ProbeRequest = { url };
  const { data } = await api.post<ApiResponse<Probe>>('/probe', body);

  return data.data;
}

export { requestProbe };
