import type { TaskDetail } from '@/features/task/types/task';
import type { ReactNode } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import z from 'zod';

import { queryClient } from '@/app/tan-query';
import { Dialog } from '@/components/dialog';
import NoData from '@/components/empty/no-data';
import Loading from '@/components/loading';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { updateTask } from '@/features/task/api';
import { taskQuery } from '@/features/task/queries';

interface TaskUpdateDialogProps {
  open: boolean;
  taskId: string | null;
  onOpenChange: (open: boolean) => void;
}

function createTaskUpdateSchema(messages: { optionsJsonInvalid: string }) {
  return z.object({
    id: z.string(),
    optionsJson: z.string().refine((value: string) => {
      try {
        const parsed = JSON.parse(value);

        return Boolean(parsed) && typeof parsed === 'object' && !Array.isArray(parsed);
      } catch {
        return false;
      }
    }, messages.optionsJsonInvalid),
    remark: z.string(),
  });
}

type TaskUpdateFormValues = z.infer<ReturnType<typeof createTaskUpdateSchema>>;

export function TaskUpdateDialog({ open, taskId, onOpenChange }: TaskUpdateDialogProps) {
  const { t } = useTranslation();
  const detailQuery = useQuery({
    ...taskQuery.detail(taskId),
    enabled: open && Boolean(taskId),
  });
  const detail = detailQuery.data;

  if (detailQuery.isFetching) {
    return (
      <TaskUpdateShell open={open} onOpenChange={onOpenChange}>
        <Loading />
      </TaskUpdateShell>
    );
  }

  if (detailQuery.isError) {
    return (
      <TaskUpdateShell open={open} onOpenChange={onOpenChange}>
        <div>{t('error.withMessage', { message: detailQuery.error.message })}</div>
      </TaskUpdateShell>
    );
  }

  if (!detail) {
    return (
      <TaskUpdateShell open={open} onOpenChange={onOpenChange}>
        <NoData />
      </TaskUpdateShell>
    );
  }

  return <TaskUpdateForm detail={detail} open={open} onOpenChange={onOpenChange} />;
}

interface TaskUpdateFormProps {
  detail: TaskDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function TaskUpdateForm({ detail, open, onOpenChange }: TaskUpdateFormProps) {
  const { t } = useTranslation();
  const form = useForm<TaskUpdateFormValues>({
    resolver: zodResolver(
      createTaskUpdateSchema({
        optionsJsonInvalid: t('task.update.optionsJsonInvalid'),
      })
    ),
    values: {
      id: detail.id,
      optionsJson: detail.optionsJson ? JSON.stringify(JSON.parse(detail.optionsJson), null, 2) : '',
      remark: detail.remark ?? '',
    },
    mode: 'onChange',
  });

  const mutation = useMutation({
    mutationFn: updateTask,
    onSuccess() {
      void queryClient.invalidateQueries({ queryKey: ['tasks', 'page'] });
      void queryClient.invalidateQueries({ queryKey: ['tasks', 'detail', { id: detail.id }] });
      toast.success(t('task.toast.updateOk'));
      onOpenChange(false);
    },
    onError(error) {
      toast.error(error instanceof Error ? error.message : t('task.toast.updateFailed'));
    },
  });

  return (
    <TaskUpdateShell
      confirmLoading={mutation.isPending}
      hideFooter={false}
      open={open}
      onConfirm={form.handleSubmit((values) => mutation.mutate(values))}
      onOpenChange={onOpenChange}
    >
      <form className="flex flex-col gap-4">
        <Controller
          control={form.control}
          name="id"
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor={field.name}>ID</FieldLabel>
              <Input {...field} disabled readOnly id={field.name} />
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="optionsJson"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldLabel htmlFor={field.name}>{t('task.update.optionsJson')}</FieldLabel>
              <Textarea
                {...field}
                aria-invalid={fieldState.invalid}
                className="min-h-64 font-mono text-xs"
                id={field.name}
              />
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="remark"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldLabel htmlFor={field.name}>{t('task.update.remark')}</FieldLabel>
              <Textarea {...field} aria-invalid={fieldState.invalid} id={field.name} />
              {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
            </Field>
          )}
        />
      </form>
    </TaskUpdateShell>
  );
}

interface TaskUpdateShellProps {
  open: boolean;
  hideFooter?: boolean;
  confirmLoading?: boolean;
  onConfirm?: () => void;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

function TaskUpdateShell({
  open,
  hideFooter = true,
  confirmLoading,
  onConfirm,
  onOpenChange,
  children,
}: TaskUpdateShellProps) {
  const { t } = useTranslation();

  return (
    <Dialog
      confirmLoading={confirmLoading}
      hideFooter={hideFooter}
      open={open}
      size="cover"
      title={t('task.update.dialogTitle')}
      onConfirm={onConfirm}
      onOpenChange={onOpenChange}
    >
      {children}
    </Dialog>
  );
}
