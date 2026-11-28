import type { ApiResponse } from '@/lib/api/type';

import { api } from '@/lib/api/client';

/**
 * 选择一个目录
 * @returns 选择的目录路径
 */
async function pickDirectoryAPI(): Promise<string | null> {
  const { data } = await api.post<ApiResponse<string | null>>('/picker/directory', null, {
    timeout: 0,
  });

  return data.data;
}

/**
 * 选择一个文件
 * @returns 选择的文件路径
 */
async function pickFileAPI(): Promise<string | null> {
  const { data } = await api.post<ApiResponse<string | null>>('/picker/file', null, {
    timeout: 0,
  });

  return data.data;
}

export { pickDirectoryAPI, pickFileAPI };
