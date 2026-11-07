import type { ComponentType } from 'react';

interface FeaturePageModule {
  default: ComponentType;
}

const pageModules = import.meta.glob<FeaturePageModule>('/src/features/**/index.tsx');

/**
 * Lazily load a component
 * @param component Component path
 * @returns The component
 */
export function lazyPage(component: string) {
  const loader = pageModules[`/src/features${component}.tsx`];

  if (!loader) {
    throw new Error(`Missing page module for component ${component}`);
  }

  return () => loader().then((module) => ({ Component: module.default }));
}
