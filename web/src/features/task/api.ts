import type { ApiResponse } from '@/lib/api/type';
import type { TaskDetail, TaskPage, TaskQuery } from './types/task';

import { api } from '@/lib/api/client';

/**
 * 分页查询任务
 * @param query 查询条件
 * @returns TaskPage
 */
async function getTaskPage(query: TaskQuery): Promise<TaskPage> {
  const { data } = await api.get<ApiResponse<TaskPage>>('/task/page', {
    params: query,
    paramsSerializer: { indexes: false },
  });

  return data.data;
}

/**
 * 查询任务详情
 * @param id 任务 ID
 * @returns 任务详情
 */
async function getTask(id: string): Promise<TaskDetail> {
  const { data } = await api.get<ApiResponse<TaskDetail>>(`/task/${id}`);

  return data.data;
}

/**
 * 删除全部任务
 */
async function deleteAllTasks(): Promise<null> {
  const { data } = await api.delete<ApiResponse<null>>('/task/all');

  return data.data;
}

export { deleteAllTasks, getTask, getTaskPage };
