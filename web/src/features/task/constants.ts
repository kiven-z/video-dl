const taskStatuses = [
  { value: 'QUEUED', label: '已排队' },
  { value: 'RUNNING', label: '运行中' },
  { value: 'PAUSED', label: '暂停' },
  { value: 'FAILED', label: '失败' },
  { value: 'SUCCEEDED', label: '成功' },
] as const;

export { taskStatuses };
