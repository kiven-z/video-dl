import type { Task, TaskStatus } from '@/components/task/task';
import type { ApiPageQuery } from '@/lib/api/type';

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

interface TaskUpdateRequest {
  id: string;
  optionsJson?: string;
  remark?: string;
}

export type { TaskDetail, TaskPage, TaskQuery, TaskUpdateRequest };
