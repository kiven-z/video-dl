import type { DownloadTask, TaskQuery } from '../types';

import { toast } from 'sonner';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

import {
  requestClearTasks,
  requestDeleteTasks,
  requestPauseTasks,
  requestRetryTasks,
  requestStartTasks,
  requestTaskPage,
} from '../api';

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
}

let requestId = 0;

const useTaskListStore = create<TaskListState>()(
  immer((set, get) => {
    const load = async (query: TaskQuery) => {
      const current = ++requestId;

      set((state) => {
        state.loading = true;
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
        if (current !== requestId) {
          return;
        }

        toast.error(error instanceof Error ? error.message : '加载任务失败');
        set((state) => {
          state.tasks = [];
          state.total = 0;
        });
      } finally {
        if (current === requestId) {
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
          toast.error(error instanceof Error ? error.message : '删除任务失败');

          return;
        }

        await load({ ...get().query });
      },

      clear: async () => {
        try {
          await requestClearTasks();
        } catch (error) {
          toast.error(error instanceof Error ? error.message : '清除任务失败');

          return;
        }

        await load({ ...get().query, pageIndex: 1 });
      },

      pause: async (ids) => {
        try {
          await requestPauseTasks(ids);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : '暂停任务失败');

          return;
        }

        await load({ ...get().query });
      },

      start: async (ids) => {
        try {
          await requestStartTasks(ids);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : '开始任务失败');

          return;
        }

        await load({ ...get().query });
      },

      retry: async (ids) => {
        try {
          await requestRetryTasks(ids);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : '重试任务失败');

          return;
        }

        await load({ ...get().query });
      },
    };
  })
);

export { useTaskListStore };
