import type { AppConfig, Preferences } from './type';

import LayoutOffcanvas from '@/assets/layout/layout-horizontal.svg?react';
import LayoutIcon from '@/assets/layout/layout-vertical.svg?react';

const APP_CONFIG: AppConfig = {
  defaultColorScheme: 'system',
  themes: [
    { id: 'light', icon: 'ri:sun-line' },
    { id: 'dark', icon: 'ri:moon-line' },
    { id: 'system', icon: 'ri:computer-line' },
  ],
  layouts: [
    { id: 'icon', icon: LayoutIcon },
    { id: 'offcanvas', icon: LayoutOffcanvas },
  ],
  locales: [
    { locale: 'zh-CN', label: '简体中文' },
    { locale: 'en', label: 'English' },
  ],
  directionItems: [
    { id: 'ltr', icon: 'ri:text-direction-l' },
    { id: 'rtl', icon: 'ri:text-direction-r' },
  ],
};

const DEFAULT_PREFERENCES: Preferences = {
  colorScheme: APP_CONFIG.defaultColorScheme,
  locale: APP_CONFIG.locales[0].locale,
  layout: APP_CONFIG.layouts[0].id,
  direction: APP_CONFIG.directionItems[0].id,
  grey: false,
  weak: false,
};

export { APP_CONFIG, DEFAULT_PREFERENCES };
