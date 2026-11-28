import type { Settings } from './api';

import { queryOptions } from '@tanstack/react-query';

import { getDefaultSettings, getSettings, saveSettings, updateDefaultSettings } from './api';

const settingQuery = {
  getSettings() {
    return queryOptions({ queryKey: ['settings'], queryFn: getSettings });
  },

  getDefaultSettings() {
    return queryOptions({ queryKey: ['default-settings'], queryFn: getDefaultSettings });
  },

  saveSettings(body: Settings) {
    return queryOptions({ queryKey: ['save-settings', body], queryFn: () => saveSettings(body) });
  },

  updateDefaultSettings() {
    return queryOptions({ queryKey: ['default-settings'], queryFn: updateDefaultSettings });
  },
};

export { settingQuery };
