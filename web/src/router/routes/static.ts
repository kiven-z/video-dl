import type { AppRoute } from '@/router/access/types';

import { toMenu } from '@/router/access/menu';

export const staticRoutes: AppRoute[] = [
  {
    name: 'Health',
    path: '/health',
    component: '/health/index',
    meta: { title: 'routes.health', icon: 'ri:heart-pulse-line' },
  },
  {
    name: 'Download',
    path: '/',
    component: '/download/index',
    meta: { title: 'routes.download', icon: 'ri:download-line' },
  },
  {
    name: 'Task',
    path: '/tasks',
    component: '/task/index',
    meta: { title: 'routes.task', icon: 'ri:list-check' },
  },
  {
    name: 'TaskProgress',
    path: '/progress',
    component: '/progress/index',
    meta: { title: 'routes.taskProgress', icon: 'ri:progress-3-line' },
  },
  {
    name: 'SupportedPlatforms',
    path: '/platforms',
    component: '/platforms/index',
    meta: { title: 'routes.platforms', icon: 'ri:global-line' },
  },
  {
    name: 'Settings',
    path: '/settings',
    component: '/settings/index',
    meta: { title: 'routes.settings', icon: 'ri:settings-3-line' },
  },
];

export const staticMenu = toMenu(staticRoutes);
