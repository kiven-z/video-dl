import { queryOptions } from '@tanstack/react-query';

import { getDependenciesHealth, getHealth } from './api';

const healthQuery = {
  overview() {
    return queryOptions({ queryKey: ['health'], queryFn: getHealth });
  },

  dependencies(names?: string[]) {
    return queryOptions({
      queryKey: ['health', 'dependencies', { names }] as const,
      queryFn: () => getDependenciesHealth(names),
    });
  },
};

export { healthQuery };
