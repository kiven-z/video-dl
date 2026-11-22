import { api } from '@/lib/api/client.ts';

/**
 * 获取健康检查结果
 * @returns 健康检查结果
 */
async function getHealth() {
  const { data } = await api.get('/health');

  return data;
}

export { getHealth };
