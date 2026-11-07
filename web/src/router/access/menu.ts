import type { AppRoute } from './types';

export interface MenuLink {
  title: string;
  icon?: string;
  path: string;
}

export interface MenuGroup {
  title: string;
  icon?: string;
  children: MenuLink[];
}

export type MenuItem = MenuLink | MenuGroup;

export function toMenu(routes: AppRoute[]): MenuItem[] {
  return [...routes]
    .sort((a, b) => (a.meta.order ?? 0) - (b.meta.order ?? 0))
    .flatMap((route): MenuItem[] => {
      // Hidden items are excluded from the menu
      if (route.meta.hideInMenu) {
        return [];
      }

      const children = route.children ? toMenu(route.children) : [];

      // Page: absolute path, and it cannot have child menu items
      if (route.component) {
        if (!route.path || !route.path.startsWith('/')) {
          throw new Error(`Page route ${route.name} path must start with /`);
        }

        if (children.length > 0) {
          throw new Error(`Page route ${route.name} cannot contain menu children`);
        }

        return [{ title: route.meta.title, icon: route.meta.icon, path: route.path }];
      }

      // Directory: only leaf links are kept; the group is omitted when it has no visible children
      const links: MenuLink[] = [];

      for (const child of children) {
        if (!('path' in child)) {
          throw new Error(`Menu group ${route.name} cannot contain nested groups`);
        }

        links.push(child);
      }

      if (links.length === 0) {
        return [];
      }

      return [{ title: route.meta.title, icon: route.meta.icon, children: links }];
    });
}
