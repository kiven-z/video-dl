import type { ComponentProps, ReactNode } from 'react';
import type { Task, TaskStatus } from './task';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { TaskDetailDialog } from './task-detail-dialog';
import { TaskStatusBadge } from './task-status-badge';
import { TaskUpdateDialog } from './task-update-dialog';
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

interface TaskItemCardProps {
  task: Task;
  footer?: ReactNode;
}

export function TaskItemCard({ task, footer }: TaskItemCardProps) {
  const { t } = useTranslation();
  const PRIMARY_ACTION_META: Partial<Record<TaskStatus, PrimaryActionMeta>> = {
    RUNNING: { key: 'pause', label: t('task.action.pause'), variant: 'secondary' },
    PAUSED: { key: 'resume', label: t('task.action.resume'), variant: 'secondary' },
    FAILED: { key: 'resume', label: t('task.action.retry'), variant: 'secondary' },
  };

  const total = task.totalBytes ?? 0;
  const confirm = useDialog();
  const [detailOpen, setDetailOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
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
          {task.title || task.url || t('task.untitled')}
          <span className="font-normal text-muted-foreground">· {formatBytes(total)}</span>
          <TaskStatusBadge status={task.status} />
        </ItemTitle>

        <ItemDescription className="flex flex-col gap-1">
          <span>{task.url}</span>
          <span>{task.filename}</span>
        </ItemDescription>
      </ItemContent>

      <ItemActions>
        <Button variant="secondary" onClick={() => setDetailOpen(true)}>
          {t('task.action.detail')}
        </Button>
        <Button disabled={busy} variant="secondary" onClick={() => setUpdateOpen(true)}>
          {t('task.action.edit')}
        </Button>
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
              title: t('task.deleteTitle'),
              content: t('task.deleteConfirm'),
              async onOk() {
                await remove.mutateAsync();
              },
            });
          }}
        >
          {remove.isPending ? <Loader2 className="animate-spin" /> : t('task.action.delete')}
        </Button>
      </ItemActions>

      {footer && <ItemFooter>{footer}</ItemFooter>}
      <TaskDetailDialog open={detailOpen} taskId={task.id} onOpenChange={setDetailOpen} />
      <TaskUpdateDialog open={updateOpen} taskId={task.id} onOpenChange={setUpdateOpen} />
    </Item>
  );
}
