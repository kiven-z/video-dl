import type { DownloadRequest, ProbeRequest } from './api';

import { mutationOptions } from '@tanstack/react-query';

import { probe, submit } from './api';

const downloadQuery = {
  probe() {
    return mutationOptions({
      mutationKey: ['probe'],
      mutationFn: (body: ProbeRequest) => probe(body),
    });
  },

  submit() {
    return mutationOptions({
      mutationKey: ['download', 'submit'],
      mutationFn: (body: DownloadRequest) => submit(body),
    });
  },
};

export { downloadQuery };
