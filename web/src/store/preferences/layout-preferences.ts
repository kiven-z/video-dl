import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { APP_CONFIG } from '@/config/app-config';

function isLayoutMode(value: string) {
  const LAYOUT_MODE_SET = new Set<string>(APP_CONFIG.layouts.map((item) => item.id));

  return LAYOUT_MODE_SET.has(value);
}

interface LayoutPreferencesState {
  /** How the sidebar collapses */
  layout: string;
  /** Set how the sidebar collapses */
  setLayout: (value: string) => void;
}

/** Layout preference (ui.layout) */
export const useLayoutPreferencesStore = create<LayoutPreferencesState>()(
  persist(
    (set) => ({
      layout: APP_CONFIG.layouts[0].id,

      setLayout: (value) => {
        if (!isLayoutMode(value)) {
          return;
        }

        set({ layout: value });
      },
    }),
    {
      name: 'ui.layout',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ layout: state.layout }),
    }
  )
);
