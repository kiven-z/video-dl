import { queryOptions } from '@tanstack/react-query';

import { getTaskPage } from './api';
import { TaskQuery } from './types/task';

const taskQuery = {
  page(query: TaskQuery) {
    return queryOptions({
      queryKey: ['tasks', 'page', query],
      queryFn() {
        return getTaskPage(query);
      },
    });
  },
};

export { taskQuery };
