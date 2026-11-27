import type { ApiResponse } from '@/lib/api/type';

import { api } from '@/lib/api/client.ts';

/**
 * 获取平台列表
 * @param keyword 平台名称关键字，不传则返回全部
 * @returns 平台列表
 */
async function getPlatforms(keyword?: string) {
  const { data } = await api.get<ApiResponse<string[]>>('/platforms/list', {
    params: { keyword },
  });

  return data.data;
}

export { getPlatforms };
