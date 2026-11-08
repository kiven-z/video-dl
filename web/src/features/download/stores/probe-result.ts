import type { Probe } from '../types';

import { create } from 'zustand';

import { requestProbe } from '../api';

interface ProbeResultState {
  result: Probe | null;
  probe: (url: string) => Promise<void>;
}

const useProbeResultStore = create<ProbeResultState>((set) => ({
  result: null,

  probe: async (url: string) => {
    const result = await requestProbe(url);

    set({ result });
  },
}));

export { useProbeResultStore };
