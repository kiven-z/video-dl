import type { Task } from '@/components/download-progress/types';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import ProgressItem from '@/components/download-progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function TaskProgressPage() {
  const { t } = useTranslation();
  const [tasks, setTasks] = useState<Record<string, Task>>({});

  useEffect(() => {
    const source = new EventSource('/api/task/progress');

    source.addEventListener('progress', (event) => {
      const task = JSON.parse(event.data) as Task;
      const id = String(task.id);

      setTasks((current) => ({ ...current, [id]: { ...task, id } }));
    });

    source.addEventListener('done', (event) => {
      const id = String(JSON.parse(event.data));

      setTasks((current) => {
        const next = { ...current };

        delete next[id];

        return next;
      });
    });

    return () => source.close();
  }, []);

  const list = Object.values(tasks);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('routes.taskProgress')}</CardTitle>
        <CardDescription>{list.length}个正在下载</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {list.map((task) => (
          <ProgressItem key={task.id} task={task} />
        ))}
      </CardContent>
    </Card>
  );
}
