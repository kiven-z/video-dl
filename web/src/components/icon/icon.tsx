import { Icon as Iconify } from '@iconify/react';

import { OFFLINE_ICONS } from './offline';

interface IconProps {
  /** Iconify name, for example `ri:sun-line` */
  name: string;
  className?: string;
  width?: string | number;
  height?: string | number;
}

/**
 * Icon name from config or an API: use the compiled icon when it is in the offline map, otherwise load it from the Iconify CDN.
 * For an icon hardcoded in a component, `import … from '~icons/…'` directly instead of using this component.
 */
export function Icon({ name, className, width, height }: IconProps) {
  const OfflineIcon = OFFLINE_ICONS[name];

  if (OfflineIcon) {
    return <OfflineIcon aria-hidden className={className} height={height} width={width} />;
  }

  return <Iconify aria-hidden className={className} height={height} icon={name} width={width} />;
}
