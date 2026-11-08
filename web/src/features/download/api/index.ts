import type { ApiResponse } from '@/api/type';
import type { Probe, ProbeRequest } from '../types';

import { api } from '@/api/client';

interface JobSpec {
  url: string;
  source: string;
  origin: string;
  title: string;
  selection: {
    preset: 'best' | '1080p' | 'm4a' | 'mp3' | null;
    formatIds: string[];
    subtitleLangs: string[];
    entryIds: string[];
  };
}

interface Job extends JobSpec {
  id: string;
  status: 'queued' | 'running' | 'finished' | 'failed';
  error: string | null;
  filePath: string | null;
  createdAt: string;
  finishedAt: string | null;
}

async function requestProbe(url: string): Promise<Probe> {
  const body: ProbeRequest = { url };
  const { data } = await api.post<ApiResponse<Probe>>('/probe', body);

  return data.data;
}

async function directDownload(url: string): Promise<void> {
  const body: ProbeRequest = { url };

  await api.post<ApiResponse<null>>('/direct-download', body);
}

async function createJob(jobSpec: JobSpec): Promise<Job> {
  const { data } = await api.post<ApiResponse<Job>>('/jobs', jobSpec);

  return data.data;
}

export { createJob, directDownload, requestProbe };
