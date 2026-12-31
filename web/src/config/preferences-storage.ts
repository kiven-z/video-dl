import type { Preferences } from './type';

import { DEFAULT_PREFERENCES } from './app-config';

const STORAGE_KEY = 'ui.preferences';

/**
 * 读取用户偏好设置
 * @returns 用户偏好设置
 */
export function readPreferences() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return DEFAULT_PREFERENCES;
    }

    const parsed = JSON.parse(raw) as Partial<Preferences>;

    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
    };
  } catch {
    // 防止用户本地有损坏的 JSON 或禁用 storage
    return DEFAULT_PREFERENCES;
  }
}

/**
 * 写入用户偏好设置
 * @param value 用户偏好设置
 */
export function writePreferences(value: Preferences) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // 忽略无痕模式/配额已满等异常
  }
}

/**
 * 清空用户偏好设置
 */
export function clearPreferences(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
