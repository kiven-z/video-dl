import type { ApiResponse } from '@/lib/api/type';
import type { TaskDetail, TaskPage, TaskQuery, TaskUpdateRequest } from './types/task';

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
async function getTask(id: string | null): Promise<TaskDetail> {
  const { data } = await api.get<ApiResponse<TaskDetail>>(`/task/${id}`);

  return data.data;
}

/**
 * 暂停任务
 * @param id 任务 ID
 */
async function pauseTask(id: string): Promise<null> {
  const { data } = await api.put<ApiResponse<null>>(`/task/pause/${id}`);

  return data.data;
}

/**
 * 恢复任务
 * @param id 任务 ID
 */
async function resumeTask(id: string): Promise<null> {
  const { data } = await api.put<ApiResponse<null>>(`/task/resume/${id}`);

  return data.data;
}

/**
 * 修改任务
 * @param payload 任务修改请求
 */
async function updateTask(payload: TaskUpdateRequest): Promise<null> {
  const { data } = await api.put<ApiResponse<null>>('/task', payload);

  return data.data;
}

/**
 * 批量删除任务
 * @param ids 任务 ID 列表
 */
async function deleteTasks(ids: string[]): Promise<string> {
  const { data } = await api.delete<ApiResponse<string>>('/task', {
    params: { ids },
    paramsSerializer: { indexes: false },
  });

  return data.data;
}

/**
 * 删除全部任务
 */
async function deleteAllTasks(): Promise<null> {
  const { data } = await api.delete<ApiResponse<null>>('/task/all');

  return data.data;
}

export { deleteAllTasks, deleteTasks, getTask, getTaskPage, pauseTask, resumeTask, updateTask };
