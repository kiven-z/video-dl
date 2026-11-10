const EMPTY = '—';

/**
 * 计数：按 locale 分组显示
 * @param value 计数
 * @param locale 语言
 * @returns 计数
 */
export function formatCount(value: number | null | undefined, locale: string): string {
  if (value == null) {
    return EMPTY;
  }

  return new Intl.NumberFormat(locale).format(value);
}
