import type { ApiResponse } from '@/lib/api/type';
import type { TaskPage, TaskQuery } from '../types';

import { api } from '@/lib/api/client';

/**
 * 按筛选条件和分页查询下载任务
 * @param query 查询条件
 * @returns 分页查询结果
 */
async function requestTaskPage(query: TaskQuery) {
  const { data } = await api.get<ApiResponse<TaskPage>>('/download/page', {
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
  const { data } = await api.post<ApiResponse<number>>('/download/delete', ids);

  return data.data;
}

/**
 * 清空全部任务记录。
 * @returns 清空的记录数
 */
async function requestClearTasks() {
  const { data } = await api.delete<ApiResponse<number>>('/download');

  return data.data;
}

/**
 * 暂停排队或正在下载的任务
 * @param ids 任务ID列表
 * @returns 暂停的记录数
 */
async function requestPauseTasks(ids: string[]) {
  const { data } = await api.post<ApiResponse<number>>('/download/pause', ids);

  return data.data;
}

/**
 * 暂停当前筛选里排队或正在下载的任务，跨全部页
 * @param query 已生效的筛选条件
 * @returns 暂停的记录数
 */
async function requestPauseAll(query: TaskQuery) {
  const { data } = await api.post<ApiResponse<number>>('/download/pause-all', query);

  return data.data;
}

/**
 * 把暂停的任务放回队列
 * @param ids 任务ID列表
 * @returns 开始的记录数
 */
async function requestStartTasks(ids: string[]) {
  const { data } = await api.post<ApiResponse<number>>('/download/start', ids);

  return data.data;
}

/**
 * 把当前筛选里暂停的任务放回队列，跨全部页
 * @param query 已生效的筛选条件
 * @returns 恢复的记录数
 */
async function requestStartAll(query: TaskQuery) {
  const { data } = await api.post<ApiResponse<number>>('/download/start-all', query);

  return data.data;
}

/**
 * 把失败的任务放回队列
 * @param ids 任务ID列表
 * @returns 重试的记录数
 */
async function requestRetryTasks(ids: string[]) {
  const { data } = await api.post<ApiResponse<number>>('/download/retry', ids);

  return data.data;
}

export {
  requestClearTasks,
  requestDeleteTasks,
  requestPauseAll,
  requestPauseTasks,
  requestRetryTasks,
  requestStartAll,
  requestStartTasks,
  requestTaskPage,
};
