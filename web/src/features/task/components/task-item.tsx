import type { DownloadTask } from '../types';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Item, ItemActions, ItemContent, ItemTitle } from '@/components/ui/item';
import { Progress } from '@/components/ui/progress';
import { formatBytes } from '@/lib/file';

interface TaskItemProps {
  task: DownloadTask;
}

function TaskItem({ task }: TaskItemProps) {
  const percent = task.totalBytes > 0 ? Number(((task.downloadedBytes / task.totalBytes) * 100).toFixed(2)) : 0;

  return (
    <Item>
      <ItemContent className="min-w-0 gap-2">
        <ItemTitle className="line-clamp-none block max-w-[80%] wrap-break-word whitespace-normal">
          {task.title}
        </ItemTitle>
        <p className="max-w-[80%] text-sm wrap-break-word text-muted-foreground">{task.filename}</p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <Badge>{task.status}</Badge>
          <span>{task.stage}</span>

          <span className="flex min-w-40 flex-1 items-center gap-2">
            <Progress className="h-1.5 flex-1" value={percent} />
            <span className="tabular-nums">{percent}%</span>
          </span>

          <span className="tabular-nums">
            {formatBytes(task.downloadedBytes)} / {formatBytes(task.totalBytes)}
          </span>

          <span className="tabular-nums">{formatBytes(task.speed)}/s</span>

          <span className="tabular-nums">
            {task.fragmentIndex ?? 0}/{task.fragmentCount ?? 0}
          </span>
        </div>

        <p className="max-w-[80%] text-xs wrap-break-word text-muted-foreground">{task.url}</p>
        <p className="text-xs text-muted-foreground">
          {task.createdAt}
          <span className="px-1">|</span>
          {task.updatedAt}
        </p>
        {task.status === 'failed' && task.error ? <p className="text-xs text-destructive">{task.error}</p> : null}
      </ItemContent>

      <ItemActions className="flex flex-col gap-2">
        <Button size="sm">开始</Button>
        <Button size="sm" variant="outline">
          暂停
        </Button>
        <Button size="sm" variant="destructive">
          删除
        </Button>
        <Button size="sm" variant="secondary">
          重试
        </Button>
      </ItemActions>
    </Item>
  );
}

export default TaskItem;
