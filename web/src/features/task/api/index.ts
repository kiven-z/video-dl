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

export { requestTaskPage };
