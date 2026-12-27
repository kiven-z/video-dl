import type { ComponentProps, ReactNode } from 'react';
import type { Task, TaskStatus } from './task';

import { Loader2 } from 'lucide-react';

import { TaskStatusBadge } from './task-status-badge';
import { useTaskActions } from './use-task-actions';

import { useDialog } from '@/components/dialog';
import { Button } from '@/components/ui/button';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';
import { formatBytes } from '@/lib/file';

interface PrimaryActionMeta {
  key: 'pause' | 'resume';
  label: string;
  variant: ComponentProps<typeof Button>['variant'];
}

const PRIMARY_ACTION_META: Partial<Record<TaskStatus, PrimaryActionMeta>> = {
  RUNNING: { key: 'pause', label: '暂停', variant: 'secondary' },
  PAUSED: { key: 'resume', label: '继续', variant: 'secondary' },
  FAILED: { key: 'resume', label: '重试', variant: 'secondary' },
};

interface TaskItemCardProps {
  task: Task;
  actions?: ReactNode;
  footer?: ReactNode;
}

export function TaskItemCard({ task, actions, footer }: TaskItemCardProps) {
  const total = task.totalBytes ?? 0;
  const confirm = useDialog();
  const { pause, resume, remove, busy } = useTaskActions(task.id);
  const primary = PRIMARY_ACTION_META[task.status];
  const primaryMutation = primary?.key === 'pause' ? pause : resume;

  return (
    <Item>
      <ItemMedia className="h-auto w-25">
        <img
          alt={task.title ?? undefined}
          className="h-auto w-full rounded-md object-cover"
          referrerPolicy="no-referrer"
          src={task.thumbnail ?? undefined}
        />
      </ItemMedia>

      <ItemContent>
        <ItemTitle>
          {task.title || task.url || '未命名任务'}
          <span className="font-normal text-muted-foreground">· {formatBytes(total)}</span>
        </ItemTitle>

        <ItemDescription className="flex flex-col gap-1">
          <span>{task.url}</span>
          <span>{task.filename}</span>
        </ItemDescription>
      </ItemContent>

      <ItemActions>
        <TaskStatusBadge status={task.status} />

        <div className="flex flex-col gap-2">
          {actions}
          {primary && (
            <Button disabled={busy} variant={primary.variant} onClick={() => primaryMutation.mutate()}>
              {primaryMutation.isPending ? <Loader2 className="animate-spin" /> : primary.label}
            </Button>
          )}
          <Button
            disabled={busy}
            variant="destructive"
            onClick={() => {
              confirm.warning({
                title: '删除任务',
                content: '将停止下载并清理未完成的分片文件，确认删除？',
                async onOk() {
                  await remove.mutateAsync();
                },
              });
            }}
          >
            {remove.isPending ? <Loader2 className="animate-spin" /> : '删除'}
          </Button>
        </div>
      </ItemActions>

      {footer && <ItemFooter>{footer}</ItemFooter>}
    </Item>
  );
}
