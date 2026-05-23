import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

import { getCurrentTimezone } from '@vben/utils';

dayjs.extend(utc);
dayjs.extend(timezone);

const DATE_TIME_FORMAT = 'YYYY-MM-DD HH:mm:ss';

function getDateTimeRangePickerProps() {
  return {
    format: DATE_TIME_FORMAT,
    showTime: {
      defaultValue: [dayjs().startOf('day'), dayjs().endOf('day')],
    },
  };
}

function toTimestamp(value: any, timezoneValue = getCurrentTimezone()) {
  if (value === null || value === undefined || value === '') {
    return undefined;
  }
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string') {
    if (/^\d+$/.test(value)) {
      return Number(value);
    }
    const parsedWithTimezone = dayjs.tz(value, DATE_TIME_FORMAT, timezoneValue);
    if (parsedWithTimezone.isValid()) {
      return parsedWithTimezone.valueOf();
    }
    const parsed = dayjs(value);
    return parsed.isValid() ? parsed.valueOf() : undefined;
  }
  if (dayjs.isDayjs(value)) {
    const parsedWithTimezone = dayjs.tz(
      value.format(DATE_TIME_FORMAT),
      DATE_TIME_FORMAT,
      timezoneValue,
    );
    if (parsedWithTimezone.isValid()) {
      return parsedWithTimezone.valueOf();
    }
    const ts = Number(value.valueOf());
    return Number.isNaN(ts) ? undefined : ts;
  }
  if (typeof value?.valueOf === 'function') {
    const ts = Number(value.valueOf());
    return Number.isNaN(ts) ? undefined : ts;
  }
  return undefined;
}

function withRangeTimeParams(
  params: Record<string, any>,
  options: {
    endField?: string;
    rangeField?: string;
    startField?: string;
    timezone?: string;
  } = {},
) {
  const {
    rangeField = 'createTime',
    startField = 'createTimeStart',
    endField = 'createTimeEnd',
    timezone = getCurrentTimezone(),
  } = options;
  const next = { ...params };
  const [start, end] = Array.isArray(next[rangeField]) ? next[rangeField] : [];
  delete next[rangeField];

  const startValue = toTimestamp(start, timezone);
  const endValue = toTimestamp(end, timezone);
  if (startValue !== undefined) {
    next[startField] = startValue;
  }
  if (endValue !== undefined) {
    next[endField] = endValue;
  }
  return next;
}

export { getDateTimeRangePickerProps, toTimestamp, withRangeTimeParams };
