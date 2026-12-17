import type { Task, TaskStatus } from './types';

import { Loader2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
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
import { Progress } from '@/components/ui/progress';
import { formatBytes } from '@/lib/file';

interface ProgressItemProps {
  task: Task;
  showProgress?: boolean;
}

export default function ProgressItem({ task, showProgress = true }: ProgressItemProps) {
  const total = task.totalBytes ?? 0;
  const downloaded = task.downloadedBytes ?? 0;
  const progress = total > 0 ? Math.min(100, (downloaded / total) * 100) : undefined;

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
          <span> {task.filename}</span>
        </ItemDescription>
      </ItemContent>

      <ItemActions>
        <TaskStatusBadge status={task.status} />

        <div className="flex flex-col gap-2">
          <TaskAction status={task.status} />
        </div>
      </ItemActions>

      {showProgress && (
        <ItemFooter>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {progress && <Progress value={progress} />}
            <span className="text-xs text-muted-foreground">
              {formatBytes(downloaded)} / {total ? formatBytes(total) : '未知'}
            </span>
          </div>
        </ItemFooter>
      )}
    </Item>
  );
}

function TaskStatusBadge({ status }: { status: TaskStatus }) {
  switch (status) {
    case 'QUEUED':
      return <Badge variant="outline">排队中</Badge>;
    case 'RUNNING':
      return (
        <Badge variant="secondary">
          <Loader2 className="h-4 w-4 animate-spin" />
          下载中...
        </Badge>
      );
    case 'PAUSED':
      return <Badge className="bg-yellow-500 text-white">暂停中</Badge>;
    case 'FAILED':
      return <Badge variant="destructive">下载失败</Badge>;
    case 'SUCCEEDED':
      return <Badge>下载成功</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

function TaskAction({ status }: { status: TaskStatus }) {
  switch (status) {
    case 'RUNNING':
      return (
        <>
          <Button className="bg-yellow-500 text-white">暂停</Button>
          <Button variant="destructive">删除</Button>
        </>
      );
    case 'PAUSED':
      return (
        <>
          <Button>继续</Button>
          <Button variant="destructive">删除</Button>
        </>
      );
    case 'FAILED':
      return (
        <>
          <Button variant="secondary">重试</Button>
          <Button variant="destructive">删除</Button>
        </>
      );
    case 'QUEUED':
    case 'SUCCEEDED':
      return (
        <>
          <Button variant="destructive">删除</Button>
        </>
      );
  }
}
