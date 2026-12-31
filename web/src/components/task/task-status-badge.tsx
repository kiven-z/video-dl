import type { TaskStatus } from './task';

import { Loader2 } from 'lucide-react';
import { type ComponentProps } from 'react';

import { i18n } from '@/app/i18n';
import { Badge } from '@/components/ui/badge.tsx';

interface StatusMeta {
  label: string;
  variant: ComponentProps<typeof Badge>['variant'];
  spinning?: boolean;
}

function statusMeta(): Record<TaskStatus, StatusMeta> {
  return {
    QUEUED: { label: i18n.t('task.statusBadge.QUEUED'), variant: 'outline' },
    RUNNING: { label: i18n.t('task.statusBadge.RUNNING'), variant: 'secondary', spinning: true },
    PAUSED: { label: i18n.t('task.statusBadge.PAUSED'), variant: 'secondary' },
    FAILED: { label: i18n.t('task.statusBadge.FAILED'), variant: 'destructive' },
    SUCCEEDED: { label: i18n.t('task.statusBadge.SUCCEEDED'), variant: 'default' },
  };
}

interface TaskStatusBadgeProps {
  status: TaskStatus;
}

export function TaskStatusBadge({ status }: TaskStatusBadgeProps) {
  const meta = statusMeta()[status];

  return (
    <Badge variant={meta.variant}>
      {meta.spinning && <Loader2 className="animate-spin" />}
      {meta.label}
    </Badge>
  );
}

export default TaskStatusBadge;
