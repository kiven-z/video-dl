import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import { queryClient } from '@/app/tan-query';
import { deleteTasks, pauseTask, resumeTask } from '@/features/task/api';

export function useTaskActions(taskId: string) {
  const invalidateTasks = () => queryClient.invalidateQueries({ queryKey: ['tasks', 'page'] });

  const pause = useMutation({
    mutationFn: () => pauseTask(taskId),
    onSuccess() {
      void invalidateTasks();
      toast.success('任务已暂停');
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : '暂停任务失败');
    },
  });

  const resume = useMutation({
    mutationFn: () => resumeTask(taskId),
    onSuccess() {
      void invalidateTasks();
      toast.success('任务已恢复');
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : '恢复任务失败');
    },
  });

  const remove = useMutation({
    mutationFn: () => deleteTasks([taskId]),
    onSuccess() {
      void invalidateTasks();
      toast.success('任务已删除');
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : '删除任务失败');
    },
  });

  return {
    pause,
    resume,
    remove,
    busy: pause.isPending || resume.isPending || remove.isPending,
  };
}
