import type { DownloadTask } from '../types';

import { PauseIcon, PlayIcon, RotateCcwIcon, Trash2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Item, ItemActions, ItemContent, ItemTitle } from '@/components/ui/item';
import { Progress } from '@/components/ui/progress';
import { useTaskListStore } from '@/features/task/store';
import { formatBytes } from '@/lib/file';

interface TaskItemProps {
  task: DownloadTask;
}

function TaskItem({ task }: TaskItemProps) {
  const { t } = useTranslation();
  const remove = useTaskListStore((state) => state.remove);
  const pause = useTaskListStore((state) => state.pause);
  const start = useTaskListStore((state) => state.start);
  const retry = useTaskListStore((state) => state.retry);

  const percent = task.totalBytes > 0 ? Number(((task.downloadedBytes / task.totalBytes) * 100).toFixed(2)) : 0;

  return (
    <Item>
      <ItemContent className="min-w-0 gap-2">
        <ItemTitle className="line-clamp-none block max-w-[80%] wrap-break-word whitespace-normal">
          {task.title}
        </ItemTitle>
        <p className="max-w-[80%] text-sm wrap-break-word text-muted-foreground">{task.filename}</p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <Badge>{t(`task.status.${task.status}`)}</Badge>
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
        {task.status === 'queued' || task.status === 'running' ? (
          <Button
            size="icon-sm"
            title={t('task.action.pause')}
            type="button"
            variant="outline"
            onClick={() => {
              pause([task.id]);
            }}
          >
            <PauseIcon />
          </Button>
        ) : null}

        {task.status === 'paused' ? (
          <Button
            size="icon-sm"
            title={t('task.action.start')}
            type="button"
            variant="outline"
            onClick={() => {
              start([task.id]);
            }}
          >
            <PlayIcon />
          </Button>
        ) : null}

        {task.status === 'failed' ? (
          <Button
            size="icon-sm"
            title={t('task.action.retry')}
            type="button"
            variant="secondary"
            onClick={() => {
              retry([task.id]);
            }}
          >
            <RotateCcwIcon />
          </Button>
        ) : null}

        <Button
          size="icon-sm"
          title={t('task.action.delete')}
          type="button"
          variant="destructive"
          onClick={() => {
            remove([task.id]);
          }}
        >
          <Trash2Icon />
        </Button>
      </ItemActions>
    </Item>
  );
}

export default TaskItem;
