import { keepPreviousData, queryOptions } from '@tanstack/react-query';

import { getTask, getTaskPage } from './api';
import { TaskQuery } from './types/task';

const taskQuery = {
  page(query: TaskQuery) {
    return queryOptions({
      queryKey: ['tasks', 'page', query],
      queryFn() {
        return getTaskPage(query);
      },
      placeholderData: keepPreviousData,
    });
  },

  detail(id: string | null) {
    return queryOptions({
      queryKey: ['tasks', 'detail', { id }] as const,
      queryFn: () => getTask(id),
      enabled: Boolean(id),
    });
  },
};

export { taskQuery };
