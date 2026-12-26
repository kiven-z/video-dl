import type { Task, TaskStatus } from './types';

import { useMutation } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

import { queryClient } from '@/app/tan-query';
import { useDialog } from '@/components/dialog';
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
import { deleteTasks, pauseTask, resumeTask } from '@/features/task/api';
import TaskDetailDialog from '@/features/task/components/task-detail-dialog';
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
          <TaskAction status={task.status} taskId={task.id} />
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

function TaskAction({ status, taskId }: { status: TaskStatus; taskId: string }) {
  const confirm = useDialog();
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const invalidateTasks = () => queryClient.invalidateQueries({ queryKey: ['tasks', 'page'] });

  const pauseMutation = useMutation({
    mutationFn: () => pauseTask(taskId),
    onSuccess() {
      invalidateTasks();
      toast.success('任务已暂停');
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : '暂停任务失败');
    },
  });

  const resumeMutation = useMutation({
    mutationFn: () => resumeTask(taskId),
    onSuccess() {
      invalidateTasks();
      toast.success('任务已恢复');
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : '恢复任务失败');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteTasks([taskId]),
    onSuccess() {
      invalidateTasks();
      toast.success('任务已删除');
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : '删除任务失败');
    },
  });

  const isBusy = pauseMutation.isPending || resumeMutation.isPending || deleteMutation.isPending;

  const renderPrimaryAction = () => {
    switch (status) {
      case 'RUNNING':
        return (
          <Button className="bg-yellow-500 text-white" disabled={isBusy} onClick={() => pauseMutation.mutate()}>
            {pauseMutation.isPending ? <Loader2 className="animate-spin" /> : '暂停'}
          </Button>
        );
      case 'PAUSED':
        return (
          <Button disabled={isBusy} onClick={() => resumeMutation.mutate()}>
            {resumeMutation.isPending ? <Loader2 className="animate-spin" /> : '继续'}
          </Button>
        );
      case 'FAILED':
        return (
          <Button disabled={isBusy} variant="secondary" onClick={() => resumeMutation.mutate()}>
            {resumeMutation.isPending ? <Loader2 className="animate-spin" /> : '重试'}
          </Button>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <TaskDetailDialog open={showDetailDialog} taskId={taskId} onOpenChange={setShowDetailDialog} />

      {renderPrimaryAction()}
      <Button
        disabled={isBusy}
        variant="destructive"
        onClick={() => {
          confirm.warning({
            title: '删除任务',
            content: '将停止下载并清理未完成的分片文件，确认删除？',
            async onOk() {
              await deleteMutation.mutateAsync();
            },
          });
        }}
      >
        {deleteMutation.isPending ? <Loader2 className="animate-spin" /> : '删除'}
      </Button>
      <Button variant="secondary" onClick={() => setShowDetailDialog(true)}>
        详情
      </Button>
    </>
  );
}
