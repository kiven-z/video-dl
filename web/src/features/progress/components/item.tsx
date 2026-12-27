import type { Task, TaskStatus } from '@/components/task';

import { useMutation } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { type ComponentProps } from 'react';

import { DeleteTaskButton, TaskItemCard, useDeleteTask } from '@/components/task';
import { queryClient } from '@/app/tan-query';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { pauseTask, resumeTask } from '@/features/task/api';
import { formatBytes } from '@/lib/file';
import { Badge } from '@/components/ui/badge.tsx';

interface ProgressItemProps {
  task: Task;
}

export default function ProgressItem({ task }: ProgressItemProps) {
  const total = task.totalBytes ?? 0;
  const downloaded = task.downloadedBytes ?? 0;
  const progress = total > 0 ? Math.min(100, (downloaded / total) * 100) : undefined;

  return (
    <TaskItemCard
      actions={<TaskAction status={task.status} taskId={task.id} />}
      footer={
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {progress && <Progress value={progress} />}
          <span className="text-xs text-muted-foreground">
            {formatBytes(downloaded)} / {total ? formatBytes(total) : '未知'}
          </span>
        </div>
      }
      task={task}
    />
  );
}

interface PrimaryAction {
  label: string;
  pending: boolean;
  variant?: ComponentProps<typeof Badge>['variant'];
  run: () => void;
}

function TaskAction({ status, taskId }: { status: TaskStatus; taskId: string }) {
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

  const deleteMutation = useDeleteTask(taskId);

  const busy = pauseMutation.isPending || resumeMutation.isPending || deleteMutation.isPending;

  const primaryActions: Partial<Record<TaskStatus, PrimaryAction>> = {
    RUNNING: {
      label: '暂停',
      variant: 'outline',
      pending: pauseMutation.isPending,
      run: () => pauseMutation.mutate(),
    },
    PAUSED: {
      label: '继续',
      variant: 'secondary',
      pending: resumeMutation.isPending,
      run: () => resumeMutation.mutate(),
    },
    FAILED: {
      label: '重试',
      pending: resumeMutation.isPending,
      variant: 'secondary',
      run: () => resumeMutation.mutate(),
    },
  };

  const primary = primaryActions[status];

  return (
    <>
      {primary && (
        <Button disabled={busy} variant={primary.variant} onClick={primary.run}>
          {primary.pending ? <Loader2 className="animate-spin" /> : primary.label}
        </Button>
      )}

      <DeleteTaskButton
        disabled={busy}
        pending={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutateAsync()}
      />
    </>
  );
}
