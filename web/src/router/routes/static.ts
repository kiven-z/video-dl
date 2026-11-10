import type { AppRoute } from '@/router/access/types';

import { toMenu } from '@/router/access/menu';

export const staticRoutes: AppRoute[] = [
  {
    name: 'Download',
    path: '/',
    component: '/download/index',
    meta: { title: '下载', icon: 'ri:download-line' },
  },
  {
    name: 'Task',
    path: '/tasks',
    component: '/task/index',
    meta: { title: '任务', icon: 'ri:list-check' },
  },
  {
    name: 'Library',
    path: '/library',
    component: '/library/index',
    meta: { title: '文件', icon: 'ri:folder-line' },
  },
  {
    name: 'SupportedPlatforms',
    path: '/platforms',
    component: '/platforms/index',
    meta: { title: '支持平台', icon: 'ri:global-line' },
  },
  {
    name: 'Settings',
    path: '/settings',
    component: '/settings/index',
    meta: { title: '设置', icon: 'ri:settings-3-line' },
  },
];

export const staticMenu = toMenu(staticRoutes);
