import type { Task } from '../types/task';

import { taskStatuses } from '../constants';

import { Badge } from '@/components/ui/badge';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';
import { Progress } from '@/components/ui/progress';
import { formatBytes } from '@/lib/file';

interface TaskItemProps {
  task: Task;
}

export default function TaskItem({ task }: TaskItemProps) {
  const status = taskStatuses.find((item) => item.value === task.status);
  const total = task.totalBytes ?? 0;
  const downloaded = task.downloadedBytes ?? 0;
  const progress = total > 0 ? Math.min(100, (downloaded / total) * 100) : undefined;

  return (
    <Item>
      {task.thumbnail && (
        <ItemMedia variant="image">
          <img alt="" src={task.thumbnail} />
        </ItemMedia>
      )}

      <ItemContent>
        <ItemTitle>{task.title || task.url || '未命名任务'}</ItemTitle>
        <ItemDescription>{task.filename || task.url}</ItemDescription>
      </ItemContent>

      <ItemActions>
        <Badge variant="secondary">{status?.label ?? task.status}</Badge>
      </ItemActions>

      {(progress != null || task.error) && (
        <ItemFooter>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {progress != null && (
              <>
                <Progress value={progress} />
                <span className="text-xs text-muted-foreground">
                  {formatBytes(downloaded)} / {formatBytes(total)}
                </span>
              </>
            )}
            {task.error && <p className="line-clamp-2 text-xs text-destructive">{task.error}</p>}
          </div>
        </ItemFooter>
      )}
    </Item>
  );
}
