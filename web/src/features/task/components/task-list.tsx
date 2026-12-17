import type { TaskPage } from '../types/task';

import { ReactNode } from 'react';

import ProgressItem from '@/components/download-progress';
import NoData from '@/components/empty/no-data';
import Loading from '@/components/loading';
import { DataTablePagination } from '@/components/table/data-table';

interface TaskListProps {
  data?: TaskPage;
  error: Error | null;
  isError: boolean;
  isFetching: boolean;
  onPageChange: (pageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export default function TaskList(props: TaskListProps) {
  if (props.isFetching) {
    return (
      <TaskListCard data={props.data} onPageChange={props.onPageChange} onPageSizeChange={props.onPageSizeChange}>
        <Loading />
      </TaskListCard>
    );
  }

  if (props.isError) {
    return (
      <TaskListCard data={props.data} onPageChange={props.onPageChange} onPageSizeChange={props.onPageSizeChange}>
        <div>{props.error?.message}</div>
      </TaskListCard>
    );
  }

  if (!props.data?.list.length) {
    return (
      <TaskListCard data={props.data} onPageChange={props.onPageChange} onPageSizeChange={props.onPageSizeChange}>
        <NoData />
      </TaskListCard>
    );
  }

  return (
    <TaskListCard data={props.data} onPageChange={props.onPageChange} onPageSizeChange={props.onPageSizeChange}>
      <div className="flex flex-col gap-4">
        {props.data.list.map((task) => (
          <ProgressItem key={task.id} showProgress={false} task={task} />
        ))}
      </div>
    </TaskListCard>
  );
}

interface TaskListCardProps {
  data?: TaskPage;
  onPageChange: (pageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  children: ReactNode;
}

function TaskListCard({ data, onPageChange, onPageSizeChange, children }: TaskListCardProps) {
  return (
    <div className="rounded-lg border p-4 shadow-sm">
      {children}
      {data && (
        <div className="mt-4 border-t pt-4">
          <DataTablePagination
            pagination={{
              currentPage: data.pageNo,
              pageSize: data.pageSize,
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
