import { api } from '@/lib/api/client.ts';

/**
 * 获取所有可用的提取器
 * @param keyword - 平台名称关键字
 * @returns 提取器列表
 */
async function getExtractors(keyword: string) {
  const { data } = await api.get('/platforms/list', { params: { keyword } });

  return data.data;
}

export { getExtractors };
