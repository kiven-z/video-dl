import type { ReactNode } from 'react';
import type { Task } from './task';

import { TaskStatusBadge } from './task-status-badge';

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

interface TaskItemCardProps {
  task: Task;
  actions?: ReactNode;
  footer?: ReactNode;
}

export function TaskItemCard({ task, actions, footer }: TaskItemCardProps) {
  const total = task.totalBytes ?? 0;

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

        {actions && <div className="flex flex-col gap-2">{actions}</div>}
      </ItemActions>

      {footer && <ItemFooter>{footer}</ItemFooter>}
    </Item>
  );
}
