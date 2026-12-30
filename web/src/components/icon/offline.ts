import type { ComponentType, SVGProps } from 'react';

import ComputerLine from '~icons/ri/computer-line';
import DownloadLine from '~icons/ri/download-line';
import FolderLine from '~icons/ri/folder-line';
import GlobalLine from '~icons/ri/global-line';
import HeartPulseLine from '~icons/ri/heart-pulse-line';
import ListCheck from '~icons/ri/list-check';
import Progress3Line from '~icons/ri/progress-3-line';
import MoonLine from '~icons/ri/moon-line';
import Settings3Line from '~icons/ri/settings-3-line';
import SunLine from '~icons/ri/sun-line';
import TextDirectionL from '~icons/ri/text-direction-l';
import TextDirectionR from '~icons/ri/text-direction-r';

type SvgIcon = ComponentType<SVGProps<SVGSVGElement>>;

/** 配置里的图标名对应 unplugin 的构建产物。常用壳层图标登记在这里。 */
export const OFFLINE_ICONS: Record<string, SvgIcon> = {
  'ri:computer-line': ComputerLine,
  'ri:download-line': DownloadLine,
  'ri:folder-line': FolderLine,
  'ri:global-line': GlobalLine,
  'ri:heart-pulse-line': HeartPulseLine,
  'ri:list-check': ListCheck,
  'ri:progress-3-line': Progress3Line,
  'ri:moon-line': MoonLine,
  'ri:settings-3-line': Settings3Line,
  'ri:sun-line': SunLine,
  'ri:text-direction-l': TextDirectionL,
  'ri:text-direction-r': TextDirectionR,
};
