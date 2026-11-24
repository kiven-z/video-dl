import type { ApiResponse } from '@/lib/api/type';

import { api } from '@/lib/api/client.ts';

/**
 * 获取健康检查结果
 * @returns 健康检查结果
 */
async function getHealth() {
  const { data } = await api.get('/health');

  return data;
}

interface DependencyCheck {
  name: string;
  path: string;
  version: string | null;
  ok: boolean;
}

/**
 * 获取依赖健康检查结果
 * @param name 依赖名称，不传则检测全部
 * @returns 依赖健康检查结果
 */
async function getDependenciesHealth(name?: string[]): Promise<DependencyCheck[]> {
  const { data } = await api.get<ApiResponse<DependencyCheck[]>>('/health/dependencies', {
    params: { name },
    paramsSerializer: { indexes: false },
  });

  return data.data;
}

export { getDependenciesHealth, getHealth };
export type { DependencyCheck };
