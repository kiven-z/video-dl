import type { DownloadTask } from '@/features/task/types';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import TaskItem from './components/task-item';

import { useDialog } from '@/components/dialog';
import { DataTablePagination } from '@/components/table/data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTaskListStore } from '@/features/task/store';

interface TaskFilters {
  url: string;
  title: string;
  filename: string;
  status: '' | DownloadTask['status'];
}

const EMPTY_FILTERS: TaskFilters = {
  url: '',
  title: '',
  filename: '',
  status: '',
};

export default function TaskPage() {
  const { t } = useTranslation();
  const dialog = useDialog();

  const [filters, setFilters] = useState<TaskFilters>(EMPTY_FILTERS);

  const tasks = useTaskListStore((state) => state.tasks);
  const total = useTaskListStore((state) => state.total);
  const query = useTaskListStore((state) => state.query);
  const search = useTaskListStore((state) => state.search);
  const setPage = useTaskListStore((state) => state.setPage);
  const setPageSize = useTaskListStore((state) => state.setPageSize);
  const clear = useTaskListStore((state) => state.clear);
  const pauseAll = useTaskListStore((state) => state.pauseAll);
  const startAll = useTaskListStore((state) => state.startAll);
  const refresh = useTaskListStore((state) => state.refresh);

  const canPauseAll = total > 0 && (!query.status || query.status === 'queued' || query.status === 'running');
  const canStartAll = total > 0 && (!query.status || query.status === 'paused');

  useEffect(() => {
    void search({});
  }, [search]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.hidden) {
        return;
      }

      void refresh();
    }, 1000);

    return () => window.clearInterval(timer);
  }, [refresh]);

  function confirmClear() {
    dialog.confirm({
      title: t('task.confirmClear.title'),
      content: t('task.confirmClear.description'),
      okText: t('task.action.clear'),
      onOk: clear,
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle> {t('task.title')}</CardTitle>
        <CardDescription>{t('task.description')} </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          className="mb-4 flex flex-col gap-3"
          onReset={() => {
            setFilters(EMPTY_FILTERS);
            void search({});
          }}
          onSubmit={(event) => {
            event.preventDefault();
            void search({
              url: filters.url,
              title: filters.title,
              filename: filters.filename,
              status: filters.status || undefined,
            });
          }}
        >
          <FieldGroup className="grid grid-cols-1 items-center gap-x-4 gap-y-3 md:grid-cols-2 lg:grid-cols-4">
            <Field>
              <FieldLabel>{t('task.filter.url')}</FieldLabel>
              <Input
                value={filters.url}
                onChange={(event) => {
                  setFilters((current) => ({ ...current, url: event.target.value }));
                }}
              />
            </Field>
            <Field>
              <FieldLabel>{t('task.filter.title')}</FieldLabel>
              <Input
                value={filters.title}
                onChange={(event) => {
                  setFilters((current) => ({ ...current, title: event.target.value }));
                }}
              />
            </Field>

            <Field>
              <FieldLabel>{t('task.filter.status')}</FieldLabel>
              <Select
                value={filters.status}
                onValueChange={(status: TaskFilters['status']) => {
                  setFilters((current) => ({ ...current, status }));
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">{t('task.filter.all')}</SelectItem>
                  <SelectItem value="queued">{t('task.status.queued')}</SelectItem>
                  <SelectItem value="running">{t('task.status.running')}</SelectItem>
                  <SelectItem value="paused">{t('task.status.paused')}</SelectItem>
                  <SelectItem value="success">{t('task.status.success')}</SelectItem>
                  <SelectItem value="failed">{t('task.status.failed')}</SelectItem>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel>{t('task.filter.filename')}</FieldLabel>
              <Input
                value={filters.filename}
                onChange={(event) => {
                  setFilters((current) => ({ ...current, filename: event.target.value }));
                }}
              />
            </Field>
          </FieldGroup>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit">{t('task.action.query')}</Button>
            <Button type="reset" variant="outline">
              {t('task.action.reset')}
            </Button>
            <Button disabled={!canPauseAll} type="button" variant="outline" onClick={() => void pauseAll()}>
              {t('task.action.pauseAll')}
            </Button>
            <Button disabled={!canStartAll} type="button" variant="outline" onClick={() => void startAll()}>
              {t('task.action.startAll')}
            </Button>
            <Button disabled={total === 0} type="button" variant="destructive" onClick={confirmClear}>
              {t('task.action.clear')}
            </Button>
          </div>
        </form>

        <div className="h-[52vh] overflow-auto">
          {tasks.map((item) => (
            <TaskItem key={item.id} task={item} />
          ))}
        </div>
      </CardContent>

      <CardFooter>
        <DataTablePagination
          pagination={{
            total,
            pageSize: query.pageSize,
            currentPage: query.pageIndex,
          }}
          onPageCurrentChange={(pageIndex) => {
            void setPage(pageIndex);
          }}
          onPageSizeChange={(pageSize) => {
            void setPageSize(pageSize);
          }}
        />
      </CardFooter>
    </Card>
  );
}
