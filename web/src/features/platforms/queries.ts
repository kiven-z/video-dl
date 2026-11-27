import { queryOptions } from '@tanstack/react-query';

import { getPlatforms } from './api';

const platformsQuery = {
  list(keyword?: string) {
    return queryOptions({
      queryKey: ['platforms', 'list', { keyword }] as const,
      queryFn: () => getPlatforms(keyword),
    });
  },
};

export { platformsQuery };
