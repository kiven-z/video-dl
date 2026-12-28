import type { TaskPage } from '../types/task';

import { ReactNode, useState } from 'react';

import TaskDetailDialog from './task-detail-dialog';

import NoData from '@/components/empty/no-data';
import Loading from '@/components/loading';
import { TaskItemCard } from '@/components/task';
import { DataTablePagination } from '@/components/table/data-table';
import { Button } from '@/components/ui/button';

interface TaskListProps {
  data?: TaskPage;
  error: Error | null;
  isError: boolean;
  isFetching: boolean;
  pageIndex: number;
  pageSize: number;
  onPageChange: (pageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export default function TaskList(props: TaskListProps) {
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);
  const pagination = {
    data: props.data,
    pageIndex: props.pageIndex,
    pageSize: props.pageSize,
    onPageChange: props.onPageChange,
    onPageSizeChange: props.onPageSizeChange,
  };

  if (props.isFetching) {
    return (
      <TaskListCard {...pagination}>
        <Loading />
      </TaskListCard>
    );
  }

  if (props.isError) {
    return (
      <TaskListCard {...pagination}>
        <div>{props.error?.message}</div>
      </TaskListCard>
    );
  }

  if (!props.data?.list.length) {
    return (
      <TaskListCard {...pagination}>
        <NoData />
      </TaskListCard>
    );
  }

  return (
    <TaskListCard {...pagination}>
      <div className="flex flex-col gap-4">
        {props.data.list.map((task) => (
          <TaskItemCard
            key={task.id}
            actions={
              <Button variant="secondary" onClick={() => setDetailTaskId(task.id)}>
                详情
              </Button>
            }
            task={task}
          />
        ))}
        <TaskDetailDialog
          open={detailTaskId !== null}
          taskId={detailTaskId}
          onOpenChange={(open) => {
            if (!open) {
              setDetailTaskId(null);
            }
          }}
        />
      </div>
    </TaskListCard>
  );
}

interface TaskListCardProps {
  data?: TaskPage;
  pageIndex: number;
  pageSize: number;
  onPageChange: (pageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  children: ReactNode;
}

function TaskListCard({ data, pageIndex, pageSize, onPageChange, onPageSizeChange, children }: TaskListCardProps) {
  return (
    <div className="rounded-lg border p-4 shadow-sm">
      {children}
      {data && (
        <div className="mt-4 border-t pt-4">
          <DataTablePagination
            pagination={{
              currentPage: pageIndex,
              pageSize,
              total: data.total,
            }}
            onPageCurrentChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
          />
        </div>
      )}
    </div>
  );
}
