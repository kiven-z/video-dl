import type { ApiPageQuery } from '@/lib/api/type';

type TaskStatus = 'QUEUED' | 'RUNNING' | 'PAUSED' | 'FAILED' | 'SUCCEEDED';

interface Task {
  id: string;
  createdAt: string;
  updatedAt: string;
  version: number;
  remark: string | null;
  batchId: string | null;
  url: string | null;
  title: string | null;
  thumbnail: string | null;
  filename: string | null;
  status: TaskStatus;
  error: string | null;
  downloadedBytes: number | null;
  totalBytes: number | null;
}

interface TaskDetail extends Task {
  optionsJson: string | null;
}

interface TaskPage {
  pageNo: number;
  pageSize: number;
  pages: number;
  total: number;
  list: Task[];
}

interface TaskQuery extends ApiPageQuery {
  url?: string;
  status?: TaskStatus[];
  title?: string;
  filename?: string;
}

export type { Task, TaskDetail, TaskPage, TaskQuery, TaskStatus };
