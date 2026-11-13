import type { ApiResponse } from '@/lib/api/type';
import type { TaskPage, TaskQuery } from '../types';

import { api } from '@/lib/api/client';

/**
 * 按筛选条件和分页查询下载任务
 * @param query 查询条件
 * @returns 分页查询结果
 */
async function requestTaskPage(query: TaskQuery) {
  const { data } = await api.get<ApiResponse<TaskPage>>('/downloads/page', {
    params: query,
  });

  return data.data;
}

/**
 * 按 id 删除任务记录，单条和批量共用
 * @param ids 任务ID列表
 * @returns 删除的记录数
 */
async function requestDeleteTasks(ids: string[]) {
  const { data } = await api.post<ApiResponse<number>>('/downloads/delete', ids);

  return data.data;
}

/**
 * 清空全部任务记录。
 * @returns 清空的记录数
 */
async function requestClearTasks() {
  const { data } = await api.delete<ApiResponse<number>>('/downloads');

  return data.data;
}

export { requestClearTasks, requestDeleteTasks, requestTaskPage };
