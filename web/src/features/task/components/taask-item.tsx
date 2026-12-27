import { useState } from 'react';

import TaskDetailDialog from './task-detail-dialog.tsx';

import { DeleteTaskButton, Task, TaskItemCard, useDeleteTask } from '@/components/task';
import { Button } from '@/components/ui/button';

interface TaskItemProps {
  task: Task;
}

export default function TaskItem({ task }: TaskItemProps) {
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const deleteMutation = useDeleteTask(task.id);

  return (
    <TaskItemCard
      actions={
        <>
          <TaskDetailDialog open={showDetailDialog} taskId={task.id} onOpenChange={setShowDetailDialog} />

          <DeleteTaskButton pending={deleteMutation.isPending} onConfirm={() => deleteMutation.mutateAsync()} />
          <Button variant="secondary" onClick={() => setShowDetailDialog(true)}>
            详情
          </Button>
        </>
      }
      task={task}
    />
  );
}
