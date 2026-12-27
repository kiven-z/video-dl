import type { TaskStatus } from './task';

import { Loader2 } from 'lucide-react';
import { type ComponentProps } from 'react';

import { Badge } from '@/components/ui/badge.tsx';

interface StatusMeta {
  label: string;
  variant: ComponentProps<typeof Badge>['variant'];
  spinning?: boolean;
}

const STATUS_META: Record<TaskStatus, StatusMeta> = {
  QUEUED: { label: '排队中', variant: 'outline' },
  RUNNING: { label: '下载中...', variant: 'secondary', spinning: true },
  PAUSED: { label: '暂停中', variant: 'secondary' },
  FAILED: { label: '下载失败', variant: 'destructive' },
  SUCCEEDED: { label: '下载成功', variant: 'default' },
};

interface TaskStatusBadgeProps {
  status: TaskStatus;
}

export function TaskStatusBadge({ status }: TaskStatusBadgeProps) {
  const meta = STATUS_META[status];

  return (
    <Badge variant={meta.variant}>
      {meta.spinning && <Loader2 className="animate-spin" />}
      {meta.label}
    </Badge>
  );
}

export default TaskStatusBadge;
