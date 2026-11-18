import { Icon as Iconify } from '@iconify/react';

import { OFFLINE_ICONS } from './offline';

interface IconProps {
  /** Iconify 图标名，例如 `ri:sun-line` */
  name: string;
  className?: string;
  width?: string | number;
  height?: string | number;
}

/**
 * 配置或接口里的图标名：离线表里有就用编译好的图标，否则从 Iconify CDN 加载。
 * 组件里写死的图标直接 `import … from '~icons/…'`，不要用这个组件。
 */
export function Icon({ name, className, width, height }: IconProps) {
  const OfflineIcon = OFFLINE_ICONS[name];

  if (OfflineIcon) {
    return <OfflineIcon aria-hidden className={className} height={height} width={width} />;
  }

  return <Iconify aria-hidden className={className} height={height} icon={name} width={width} />;
}
