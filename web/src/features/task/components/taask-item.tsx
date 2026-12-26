import type { Task, TaskStatus } from '../types/task';

import { useMutation } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

import { queryClient } from '@/app/tan-query';
import { useDialog } from '@/components/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item';
import { deleteTasks } from '@/features/task/api';
import { formatBytes } from '@/lib/file';
import TaskDetailDialog from '@/features/task/components/task-detail-dialog.tsx';

interface ProgressItemProps {
  task: Task;
}

export default function TaskItem({ task }: ProgressItemProps) {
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
          <span className="font-normal text-muted-foreground">· {formatBytes(task.totalBytes ?? 0)}</span>
        </ItemTitle>

        <ItemDescription className="flex flex-col gap-1">
          <span>{task.url}</span>
          <span> {task.filename}</span>
        </ItemDescription>
      </ItemContent>

      <ItemActions>
        <TaskStatusBadge status={task.status} />

        <div className="flex flex-col gap-2">
          <TaskAction taskId={task.id} />
        </div>
      </ItemActions>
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

function TaskAction({ taskId }: { taskId: string }) {
  const confirm = useDialog();
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const invalidateTasks = () => queryClient.invalidateQueries({ queryKey: ['tasks', 'page'] });

  const deleteMutation = useMutation({
    mutationFn: () => deleteTasks([taskId]),
    onSuccess() {
      void invalidateTasks();
      toast.success('任务已删除');
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : '删除任务失败');
    },
  });

  const isBusy = deleteMutation.isPending;

  return (
    <>
      <TaskDetailDialog open={showDetailDialog} taskId={taskId} onOpenChange={setShowDetailDialog} />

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
