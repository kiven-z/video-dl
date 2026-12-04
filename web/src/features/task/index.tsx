import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { deleteAllTasks } from './api';
import TaskForm from './components/form';
import TaskList from './components/task-list';
import { taskQuery } from './queries';
import { taskSchema } from './taskSchema';

import { queryClient } from '@/app/tan-query';
import { useDialog } from '@/components/dialog';
import { Button } from '@/components/ui/button';

export default function TaskPage() {
  const confirm = useDialog();

  const form = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      url: undefined,
      status: [],
      title: undefined,
      filename: undefined,
      pageIndex: 1,
      pageSize: 30,
    },
    mode: 'onChange',
  });

  const taskPageQuery = useQuery(taskQuery.page(form.getValues()));

  const clearAllTasks = useMutation({
    mutationFn: deleteAllTasks,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ['tasks', 'page'] });
      toast.success('清空全部下载记录成功');
      form.reset();
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : '清空全部下载记录失败');
    },
  });

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">任务</h1>
      </div>

      <FormProvider {...form}>
        <TaskForm
          onReset={() => {
            form.reset();
            taskPageQuery.refetch();
          }}
          onSubmit={form.handleSubmit(() => {
            taskPageQuery.refetch();
          })}
        />

        <div>
          <Button
            variant="destructive"
            onClick={() => {
              confirm.warning({
                title: '清空全部下载记录',
                content: '清空后无法恢复，确认继续？',
                async onOk() {
                  await clearAllTasks.mutateAsync();
                },
              });
            }}
          >
            清空全部下载记录
          </Button>
        </div>

        <TaskList
          data={taskPageQuery.data}
          error={taskPageQuery.error}
          isError={taskPageQuery.isError}
          isFetching={taskPageQuery.isFetching}
          onPageChange={(pageIndex) => form.setValue('pageIndex', pageIndex)}
          onPageSizeChange={(pageSize) => {
            form.setValue('pageSize', pageSize);
            form.setValue('pageIndex', 1);
          }}
        />
      </FormProvider>
    </section>
  );
}
