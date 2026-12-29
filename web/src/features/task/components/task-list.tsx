import type { TaskPage } from '../types/task';

import NoData from '@/components/empty/no-data';
import Loading from '@/components/loading';
import { DataTablePagination } from '@/components/table/data-table';
import { TaskItemCard } from '@/components/task';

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
  if (props.isFetching) {
    return (
      <div className="rounded-lg border p-4 shadow-sm">
        <Loading />
      </div>
    );
  }

  if (props.isError) {
    return (
      <div className="rounded-lg border p-4 shadow-sm">
        <div>{props.error?.message}</div>
      </div>
    );
  }

  if (!props.data?.list.length) {
    return (
      <div className="rounded-lg border p-4 shadow-sm">
        <NoData />
      </div>
    );
  }

  return (
    <div className="rounded-lg border p-4 shadow-sm">
      <div className="flex flex-col gap-4">
        {props.data.list.map((task) => (
          <TaskItemCard key={task.id} task={task} />
        ))}
      </div>

      <DataTablePagination
        pagination={{
          currentPage: props.pageIndex,
          pageSize: props.pageSize,
          total: props.data?.total ?? 0,
        }}
        onPageCurrentChange={props.onPageChange}
        onPageSizeChange={props.onPageSizeChange}
      />
    </div>
  );
}
