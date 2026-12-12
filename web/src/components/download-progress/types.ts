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

export type { Task, TaskStatus };
