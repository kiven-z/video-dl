import { api } from '@/lib/api/client.ts';

/**
 * 获取所有可用的提取器
 * @param name - 提取器名称
 * @returns 提取器列表
 */
async function getExtractors(name: string): Promise<string[]> {
  const { data } = await api.get('/features/extractors', { params: { name } });

  return data.data;
}

export { getExtractors };
