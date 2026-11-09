import type { DownloadRequest } from '../types';

import { useCallback } from 'react';

import { useProbeResultStore } from '../stores/probe-result';

type Overrides = DownloadRequest['ydl_opts'];
type OverridesKey = keyof NonNullable<Overrides>;

export function useDownloadForm() {
  const downloadRequest = useProbeResultStore((state) => state.downloadRequest);
  const updateOverrides = useProbeResultStore((state) => state.updateOverrides);

  const values = downloadRequest?.ydl_opts || {};

  const setField = useCallback(
    (field: OverridesKey, value: any) => {
      updateOverrides({ [field]: value });
    },
    [updateOverrides]
  );

  const setFields = useCallback(
    (updates: Partial<Overrides>) => {
      updateOverrides(updates);
    },
    [updateOverrides]
  );

  const reset = useCallback(() => {
    if (downloadRequest) {
      updateOverrides({});
    }
  }, [downloadRequest, updateOverrides]);

  return {
    values,
    setField,
    setFields,
    reset,
    downloadRequest,
  };
}
