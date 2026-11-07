import type { RouteObject } from 'react-router-dom';
import type { AppRoute, RouteHandle } from './types';

import { Outlet } from 'react-router-dom';

import { lazyPage } from './page-map';

export function toRouteObjects(routes: AppRoute[]): RouteObject[] {
  return routes.flatMap((route): RouteObject[] => {
    const children = route.children ? toRouteObjects(route.children) : [];

    // A directory has no path; it only supplies a title for the parent breadcrumb
    if (!route.component) {
      if (children.length === 0) {
        return [];
      }

      const handle: RouteHandle = { title: route.meta.title };

      return [{ element: <Outlet />, handle, children }];
    }

    if (!route.path || !route.path.startsWith('/')) {
      throw new Error(`Page route ${route.name} path must start with /`);
    }

    const handle: RouteHandle = { title: route.meta.title, path: route.path };
    const lazy = lazyPage(route.component);

    // `/` is the root layout index; other paths drop the leading `/` and become relative
    if (route.path === '/') {
      return [{ index: true, handle, lazy }, ...children];
    }

    return [{ path: route.path.slice(1), handle, lazy }, ...children];
  });
}
