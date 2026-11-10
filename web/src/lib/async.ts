/** 等待指定毫秒数 */
export function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

/** 把数组切成固定大小的批次，最后一批可不足 size */
export function chunk<T>(items: T[], size: number) {
  const batches: T[][] = [];

  for (let i = 0; i < items.length; i += size) {
    batches.push(items.slice(i, i + size));
  }

  return batches;
}
