import type { ComponentType, SVGProps } from 'react';

/** 图标配置项（iconify 字符串图标） */
interface IconItem {
  id: string;
  icon: string;
}

/** 布局配置项（SVG 组件图标） */
interface LayoutItem {
  id: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

/** 语言配置项 */
interface LocaleItem {
  locale: string;
  label: string;
}

/** 方向配置项 */
interface DirectionItem {
  id: 'ltr' | 'rtl';
  icon: string;
}

/** 应用静态配置 */
interface AppConfig {
  defaultColorScheme: string;
  themes: IconItem[];
  layouts: LayoutItem[];
  locales: LocaleItem[];
  directionItems: DirectionItem[];
}

/** 界面偏好 */
interface Preferences {
  colorScheme: string;
  locale: string;
  layout: string;
  direction: 'ltr' | 'rtl';
  grey: boolean;
  weak: boolean;
}

export type { AppConfig, Preferences };
