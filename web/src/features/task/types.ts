import { ApiPageQuery } from '@/lib/api/type.ts';

interface DownloadTask {
  id: string;
  url: string;
  status: 'queued' | 'running' | 'paused' | 'success' | 'failed';
  stage: string;
  error: string;
  title: string;
  filename: string;
  downloadedBytes: number;
  totalBytes: number;
  speed: number;
  eta: number | null;
  fragmentIndex: number | null;
  fragmentCount: number | null;
  createdAt: string;
  updatedAt: string;
}

interface TaskQuery extends ApiPageQuery {
  url?: string;
  status?: DownloadTask['status'];
  title?: string;
  filename?: string;
}

interface TaskPage {
  list: DownloadTask[];
  total: number;
  pageNo: number;
  pageSize: number;
}

export type { DownloadTask, TaskPage, TaskQuery };
