import type { AppRoute } from '@/router/access/types';

import { toMenu } from '@/router/access/menu';

export const staticRoutes: AppRoute[] = [
  {
    name: 'Health',
    path: '/health',
    component: '/health/index',
    meta: { title: 'health.title', icon: 'ri:heart-pulse-line' },
  },
  {
    name: 'Download',
    path: '/',
    component: '/download/index',
    meta: { title: 'download.title', icon: 'ri:download-line' },
  },
  {
    name: 'Task',
    path: '/tasks',
    component: '/task/index',
    meta: { title: 'task.title', icon: 'ri:list-check' },
  },
  {
    name: 'SupportedPlatforms',
    path: '/platforms',
    component: '/platforms/index',
    meta: { title: 'platforms.title', icon: 'ri:global-line' },
  },
  {
    name: 'Settings',
    path: '/settings',
    component: '/settings/index',
    meta: { title: 'settings.nav', icon: 'ri:settings-3-line' },
  },
];

export const staticMenu = toMenu(staticRoutes);
