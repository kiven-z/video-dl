import type { ComponentType, SVGProps } from 'react';

import ComputerLine from '~icons/ri/computer-line';
import DownloadLine from '~icons/ri/download-line';
import FolderLine from '~icons/ri/folder-line';
import ListCheck from '~icons/ri/list-check';
import MoonLine from '~icons/ri/moon-line';
import Settings3Line from '~icons/ri/settings-3-line';
import SunLine from '~icons/ri/sun-line';
import TextDirectionL from '~icons/ri/text-direction-l';
import TextDirectionR from '~icons/ri/text-direction-r';

type SvgIcon = ComponentType<SVGProps<SVGSVGElement>>;

/** Config string → unplugin build output. Register frequently used shell icons here. */
export const OFFLINE_ICONS: Record<string, SvgIcon> = {
  'ri:computer-line': ComputerLine,
  'ri:download-line': DownloadLine,
  'ri:folder-line': FolderLine,
  'ri:list-check': ListCheck,
  'ri:moon-line': MoonLine,
  'ri:settings-3-line': Settings3Line,
  'ri:sun-line': SunLine,
  'ri:text-direction-l': TextDirectionL,
  'ri:text-direction-r': TextDirectionR,
};
