import { useMutation } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

import { queryClient } from '@/app/tan-query';
import { useDialog } from '@/components/dialog';
import { Button } from '@/components/ui/button';
import { deleteTasks } from '@/features/task/api';

export function useDeleteTask(taskId: string) {
  return useMutation({
    mutationFn: () => deleteTasks([taskId]),
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: ['tasks', 'page'] });
      toast.success('任务已删除');
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : '删除任务失败');
    },
  });
}

interface DeleteTaskButtonProps {
  disabled?: boolean;
  pending?: boolean;
  onConfirm: () => Promise<unknown>;
}

export function DeleteTaskButton({ disabled, pending, onConfirm }: DeleteTaskButtonProps) {
  const confirm = useDialog();

  return (
    <Button
      disabled={disabled || pending}
      variant="destructive"
      onClick={() => {
        confirm.warning({
          title: '删除任务',
          content: '将停止下载并清理未完成的分片文件，确认删除？',
          async onOk() {
            await onConfirm();
          },
        });
      }}
    >
      {pending ? <Loader2 className="animate-spin" /> : '删除'}
    </Button>
  );
}
