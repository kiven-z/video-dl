import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import localizedFormat from 'dayjs/plugin/localizedFormat';

import 'dayjs/locale/zh-cn';

dayjs.extend(customParseFormat);
dayjs.extend(localizedFormat);

const EMPTY = '—';

/**
 * 设置日期语言
 * i18n 使用 zh-CN，dayjs 的 locale 名是 zh-cn，所以需要将 locale 转换为小写
 * @param date 日期
 * @param locale 语言
 * @returns 日期
 */
function withLocale(date: dayjs.Dayjs, locale: string): dayjs.Dayjs {
  return date.locale(locale.toLowerCase());
}

/**
 * 上传日期：yt-dlp 的 upload_date 为 YYYYMMDD
 * @param value 上传日期
 * @param locale 语言
 * @returns 上传日期
 */
export function formatUploadDate(value: string | null | undefined, locale: string): string {
  if (value == null || value === '') {
    return EMPTY;
  }

  const date = dayjs(value, 'YYYYMMDD', true);

  return date.isValid() ? withLocale(date, locale).format('ll') : EMPTY;
}

/**
 * 时间戳：yt-dlp 的 timestamp 为秒级 Unix 时间戳
 * @param value 时间戳
 * @param locale 语言
 * @returns 时间戳
 */
export function formatTimestamp(value: number | null | undefined, locale: string): string {
  if (value == null) {
    return EMPTY;
  }

  return withLocale(dayjs.unix(value), locale).format('ll LT');
}

/**
 * 时长：秒 => m:ss 或 h:mm:ss
 * @param value 时长
 * @returns 时长
 */
export function formatDuration(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) {
    return EMPTY;
  }

  const total = Math.max(0, Math.floor(value));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
