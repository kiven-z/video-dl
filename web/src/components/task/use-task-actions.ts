import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { queryClient } from '@/app/tan-query';
import { deleteTasks, pauseTask, resumeTask } from '@/features/task/api';

export function useTaskActions(taskId: string) {
  const { t } = useTranslation();
  const invalidateTasks = () => queryClient.invalidateQueries({ queryKey: ['tasks', 'page'] });

  const pause = useMutation({
    mutationFn: () => pauseTask(taskId),
    onSuccess() {
      void invalidateTasks();
      toast.success(t('task.toast.pauseOk'));
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : t('task.toast.pauseFailed'));
    },
  });

  const resume = useMutation({
    mutationFn: () => resumeTask(taskId),
    onSuccess() {
      void invalidateTasks();
      toast.success(t('task.toast.resumeOk'));
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : t('task.toast.resumeFailed'));
    },
  });

  const remove = useMutation({
    mutationFn: () => deleteTasks([taskId]),
    onSuccess() {
      void invalidateTasks();
      toast.success(t('task.toast.deleteOk'));
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : t('task.toast.deleteFailed'));
    },
  });

  return {
    pause,
    resume,
    remove,
    busy: pause.isPending || resume.isPending || remove.isPending,
  };
}
