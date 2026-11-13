import type { DownloadTask, TaskQuery } from '../types';

import { toast } from 'sonner';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

import {
  requestClearTasks,
  requestDeleteTasks,
  requestPauseAll,
  requestPauseTasks,
  requestRetryTasks,
  requestStartAll,
  requestStartTasks,
  requestTaskPage,
} from '../api';

import { i18n } from '@/app/i18n';

interface TaskListState {
  loading: boolean;
  tasks: DownloadTask[];
  total: number;
  query: TaskQuery;
  search: (filters: Omit<TaskQuery, 'pageIndex' | 'pageSize'>) => Promise<void>;
  setPage: (pageIndex: number) => Promise<void>;
  setPageSize: (pageSize: number) => Promise<void>;
  remove: (ids: string[]) => Promise<void>;
  clear: () => Promise<void>;
  pause: (ids: string[]) => Promise<void>;
  start: (ids: string[]) => Promise<void>;
  retry: (ids: string[]) => Promise<void>;
  pauseAll: () => Promise<void>;
  startAll: () => Promise<void>;
  refresh: () => Promise<void>;
}

let requestId = 0;

const useTaskListStore = create<TaskListState>()(
  immer((set, get) => {
    const load = async (query: TaskQuery, silent = false) => {
      const current = ++requestId;

      set((state) => {
        if (!silent) {
          state.loading = true;
        }
        state.query = query;
      });

      try {
        const page = await requestTaskPage(query);

        if (current !== requestId) {
          return;
        }

        set((state) => {
          state.tasks = page.list;
          state.total = page.total;
          state.query.pageIndex = page.pageNo;
          state.query.pageSize = page.pageSize;
        });
      } catch (error) {
        if (current !== requestId || silent) {
          return;
        }

        toast.error(error instanceof Error ? error.message : i18n.t('task.toast.loadFailed'));
        set((state) => {
          state.tasks = [];
          state.total = 0;
        });
      } finally {
        if (!silent && current === requestId) {
          set((state) => {
            state.loading = false;
          });
        }
      }
    };

    return {
      loading: false,
      tasks: [],
      total: 0,
      query: {
        url: undefined,
        title: undefined,
        filename: undefined,
        status: undefined,
        pageIndex: 1,
        pageSize: 10,
      },

      search: async (filters) => {
        const { pageSize } = get().query;

        await load({ ...filters, pageIndex: 1, pageSize });
      },

      setPage: async (pageIndex) => {
        await load({ ...get().query, pageIndex });
      },

      setPageSize: async (pageSize) => {
        await load({ ...get().query, pageIndex: 1, pageSize });
      },

      remove: async (ids) => {
        try {
          await requestDeleteTasks(ids);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : i18n.t('task.toast.deleteFailed'));

          return;
        }

        await load({ ...get().query });
      },

      clear: async () => {
        try {
          await requestClearTasks();
        } catch (error) {
          toast.error(error instanceof Error ? error.message : i18n.t('task.toast.clearFailed'));

          return;
        }

        await load({ ...get().query, pageIndex: 1 });
      },

      pause: async (ids) => {
        try {
          await requestPauseTasks(ids);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : i18n.t('task.toast.pauseFailed'));

          return;
        }

        await load({ ...get().query });
      },

      start: async (ids) => {
        try {
          await requestStartTasks(ids);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : i18n.t('task.toast.startFailed'));

          return;
        }

        await load({ ...get().query });
      },

      retry: async (ids) => {
        try {
          await requestRetryTasks(ids);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : i18n.t('task.toast.retryFailed'));

          return;
        }

        await load({ ...get().query });
      },

      pauseAll: async () => {
        const { url, status, title, filename } = get().query;

        try {
          await requestPauseAll({ url, status, title, filename });
        } catch (error) {
          toast.error(error instanceof Error ? error.message : i18n.t('task.toast.pauseFailed'));

          return;
        }

        await load({ ...get().query });
      },

      startAll: async () => {
        const { url, status, title, filename } = get().query;

        try {
          await requestStartAll({ url, status, title, filename });
        } catch (error) {
          toast.error(error instanceof Error ? error.message : i18n.t('task.toast.startFailed'));

          return;
        }

        await load({ ...get().query });
      },

      refresh: async () => {
        await load({ ...get().query }, true);
      },
    };
  })
);

export { useTaskListStore };
