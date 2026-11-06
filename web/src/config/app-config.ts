import LayoutOffcanvas from '@/assets/layout/layout-horizontal.svg?react';
import LayoutIcon from '@/assets/layout/layout-vertical.svg?react';

const APP_CONFIG = {
  name: '视频下载',
  description: '本地视频下载',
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

export { APP_CONFIG };
