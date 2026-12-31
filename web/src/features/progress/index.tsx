import type { Task } from '@/components/task';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { TaskItemCard } from '@/components/task';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { formatBytes } from '@/lib/file';

export default function TaskProgressPage() {
  const { t } = useTranslation();
  const [tasks, setTasks] = useState<Record<string, Task>>({});

  useEffect(() => {
    const source = new EventSource('/api/task/progress');

    source.addEventListener('progress', (event) => {
      const task = JSON.parse(event.data) as Task;

      setTasks((current) => ({ ...current, [task.id]: task }));
    });

    source.addEventListener('done', (event) => {
      const id = event.data;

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
        <CardDescription>{t('task.progress.downloading', { count: list.length })}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {list.map((task) => {
          const total = task.totalBytes ?? 0;
          const downloaded = task.downloadedBytes ?? 0;
          const progress = total > 0 ? Math.min(100, (downloaded / total) * 100) : undefined;

          return (
            <TaskItemCard
              key={task.id}
              footer={
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  {progress !== undefined && <Progress value={progress} />}
                  <span className="text-xs text-muted-foreground">
                    {formatBytes(downloaded)} / {total ? formatBytes(total) : t('task.progress.unknownSize')}
                  </span>
                </div>
              }
              task={task}
            />
          );
        })}
      </CardContent>
    </Card>
  );
}
