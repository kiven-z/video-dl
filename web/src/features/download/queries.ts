import type { DownloadRequest, ProbeRequest } from './api';

import { mutationOptions } from '@tanstack/react-query';

import { probe, submit } from './api';

const downloadQuery = {
  probe() {
    return mutationOptions({
      mutationKey: ['probe'],
      mutationFn: async (body: ProbeRequest) => {
        const probeResult = await probe(body);

        const entries = probeResult.entries?.filter((entry) => entry && entry.url);
        const isArray = Array.isArray(entries) && entries?.length > 0;

        return isArray ? { ...probeResult, entries } : probeResult;
      },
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
