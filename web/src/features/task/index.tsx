import type { TaskQuery } from './types/task';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { deleteAllTasks } from './api';
import TaskForm from './components/form';
import TaskList from './components/task-list';
import { taskQuery } from './queries';
import { taskSchema } from './taskSchema';

import { queryClient } from '@/app/tan-query';
import { useDialog } from '@/components/dialog';
import { Button } from '@/components/ui/button';

const defaultQuery: TaskQuery = {
  url: undefined,
  status: [],
  title: undefined,
  filename: undefined,
  pageIndex: 1,
  pageSize: 10,
};

export default function TaskPage() {
  const { t } = useTranslation();
  const confirm = useDialog();

  const form = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      url: '',
      status: [],
      title: '',
      filename: '',
    },
    mode: 'onChange',
  });

  const [query, setQuery] = useState<TaskQuery>(defaultQuery);
  const taskPageQuery = useQuery(taskQuery.page(query));

  const clearAllTasks = useMutation({
    mutationFn: deleteAllTasks,
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: ['tasks', 'page'] });
      toast.success(t('task.toast.clearAllOk'));
      form.reset();
      setQuery(defaultQuery);
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : t('task.toast.clearAllFailed'));
    },
  });

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('routes.task')}</h1>
      </div>

      <FormProvider {...form}>
        <TaskForm
          onReset={() => {
            form.reset();
            setQuery(defaultQuery);
          }}
          onSubmit={form.handleSubmit((values) => {
            setQuery({
              ...values,
              pageIndex: 1,
              pageSize: query.pageSize,
            });
          })}
        />

        <div>
          <Button
            variant="destructive"
            onClick={() => {
              confirm.warning({
                title: t('task.clearAll'),
                content: t('task.clearAllConfirm'),
                async onOk() {
                  await clearAllTasks.mutateAsync();
                },
              });
            }}
          >
            {t('task.clearAll')}
          </Button>
        </div>

        <TaskList
          data={taskPageQuery.data}
          error={taskPageQuery.error}
          isError={taskPageQuery.isError}
          isFetching={taskPageQuery.isFetching}
          pageIndex={query.pageIndex}
          pageSize={query.pageSize}
          onPageChange={(pageIndex) => {
            setQuery((prev) => ({ ...prev, pageIndex }));
          }}
          onPageSizeChange={(pageSize) => {
            setQuery((prev) => ({ ...prev, pageSize, pageIndex: 1 }));
          }}
        />
      </FormProvider>
    </section>
  );
}
