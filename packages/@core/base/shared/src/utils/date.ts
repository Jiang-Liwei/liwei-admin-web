import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);
dayjs.extend(timezone);

type FormatDate = Date | dayjs.Dayjs | number | string;

type Format =
  | 'HH'
  | 'HH:mm'
  | 'HH:mm:ss'
  | 'YYYY'
  | 'YYYY-MM'
  | 'YYYY-MM-DD'
  | 'YYYY-MM-DD HH'
  | 'YYYY-MM-DD HH:mm'
  | 'YYYY-MM-DD HH:mm:ss'
  | (string & {});

function normalizeTimestampInput(time?: FormatDate) {
  if (typeof time !== 'string') {
    return time;
  }
  const trimmed = time.trim();
  if (!/^\d+$/.test(trimmed)) {
    return time;
  }
  // 10位秒级时间戳 -> 毫秒
  if (trimmed.length === 10) {
    return Number(trimmed) * 1000;
  }
  // 13位及以上按毫秒处理（超长截断到13位，兼容微秒/纳秒字符串）
  if (trimmed.length >= 13) {
    return Number(trimmed.slice(0, 13));
  }
  return Number(trimmed);
}

export function formatDate(time?: FormatDate, format: Format = 'YYYY-MM-DD') {
  try {
    const normalized = normalizeTimestampInput(time);
    const date = dayjs.isDayjs(normalized) ? normalized : dayjs(normalized);
    if (!date.isValid()) {
      throw new Error('Invalid date');
    }
    return date.tz().format(format);
  } catch (error) {
    console.error(`Error formatting date: ${error}`);
    return String(time ?? '');
  }
}

export function formatDateTime(time?: FormatDate) {
  return formatDate(time, 'YYYY-MM-DD HH:mm:ss');
}

export function isDate(value: any): value is Date {
  return value instanceof Date;
}

export function isDayjsObject(value: any): value is dayjs.Dayjs {
  return dayjs.isDayjs(value);
}

/**
 * 获取当前时区
 * @returns 当前时区
 */
export const getSystemTimezone = () => {
  return dayjs.tz.guess();
};

/**
 * 自定义设置的时区
 */
let currentTimezone = getSystemTimezone();

/**
 * 设置默认时区
 * @param timezone
 */
export const setCurrentTimezone = (timezone?: string) => {
  currentTimezone = timezone || getSystemTimezone();
  dayjs.tz.setDefault(currentTimezone);
};

/**
 * 获取设置的时区
 * @returns 设置的时区
 */
export const getCurrentTimezone = () => {
  return currentTimezone;
};
