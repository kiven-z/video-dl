import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';

import TaskForm from './components/form';
import TaskList from './components/task-list';
import { taskSchema } from './taskSchema';

export default function TaskPage() {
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

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">任务</h1>
      </div>

      <FormProvider {...form}>
        <TaskForm />
      </FormProvider>
      <TaskList />
    </section>
  );
}
