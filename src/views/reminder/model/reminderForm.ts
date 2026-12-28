import type { EventReminder } from '@/entities/event';
import type { GaEventParams } from '@/shared/analytics';
import { isApiError } from '@/shared/api/apiError';
import { getTimePickerValue, getTimeString, type TimePickerValue } from '@/shared/ui';

import { hasSendableTime, REMINDER_KIND_META, type ReminderKind } from './reminderKind';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const KST_OFFSET = 9 * HOUR;

export const REMINDER_LIMITS = { title: 28, message: 81 } as const;

export const REMINDER_REQUIRED_MESSAGE = '발송 일시와 보낼 문구를 모두 입력해 주세요.';

export type ReminderField = keyof EventReminder;
const REMINDER_FIELDS: readonly ReminderField[] = ['reminderAt', 'title', 'message'];

// 서버 VALIDATION_FAILED의 errors[].field 중 리마인드 입력칸만 고릅니다. 같은 필드가 여러 번 와도 한 번만 담깁니다.
export const getInvalidReminderFields = (error: unknown): ReminderField[] =>
  isApiError(error) && error.code === 'VALIDATION_FAILED'
    ? REMINDER_FIELDS.filter((field) => error.errors.some((item) => item.field === field))
    : [];

export interface ReminderFormValues extends TimePickerValue {
  // 행사일과의 날짜 차이(reminderKind의 offset). 고르기 전에는 null입니다.
  dayOffset: number | null;
  title: string;
  message: string;
}

const getDayStart = (time: number) => Math.floor((time + KST_OFFSET) / DAY) * DAY - KST_OFFSET;
const getReminderDay = (eventAt: string, dayOffset: number) =>
  getDayStart(Date.parse(eventAt)) + dayOffset * DAY;
export const hasReminderDay = (eventAt: string, dayOffset: number, now: number) =>
  getReminderDay(eventAt, dayOffset) >= getDayStart(now);

export const createReminderForm = (
  kind: ReminderKind,
  eventAt: string,
  reminder: EventReminder | null,
): ReminderFormValues => {
  const timestamp = reminder ? Date.parse(reminder.reminderAt) : NaN;
  if (!Number.isFinite(timestamp))
    return { dayOffset: null, ...getTimePickerValue(null), title: '', message: '' };
  const time = new Date(timestamp + KST_OFFSET).toISOString().slice(11, 16);
  const dayOffset = (getDayStart(timestamp) - getDayStart(Date.parse(eventAt))) / DAY;
  return {
    dayOffset:
      REMINDER_KIND_META[kind].dayOptions.find(({ offset }) => offset === dayOffset)?.offset ??
      null,
    ...getTimePickerValue(time),
    title: reminder?.title ?? '',
    message: reminder?.message ?? '',
  };
};

export const getReminderSubmission = (
  kind: ReminderKind,
  values: ReminderFormValues,
  eventAt: string,
  now: number,
):
  | {
      reminder: EventReminder;
      gaDays: GaEventParams['save_reminder']['days_before'];
      error?: never;
    }
  | { reminder?: never; error: 'required' | 'time' } => {
  const { dayOffset, title, message } = values;
  const dayOption = REMINDER_KIND_META[kind].dayOptions.find(({ offset }) => offset === dayOffset);
  if (!dayOption) return { error: 'required' };
  const time = getTimeString(values);
  const hasMessage =
    Boolean(title.trim()) &&
    Boolean(message.trim()) &&
    title.length <= REMINDER_LIMITS.title &&
    message.length <= REMINDER_LIMITS.message;
  if (!time || !hasMessage) return { error: 'required' };
  const [hours, minutes] = time.split(':').map(Number);
  const timestamp = getReminderDay(eventAt, dayOption.offset) + hours * HOUR + minutes * MINUTE;
  if (!hasSendableTime(kind, timestamp, eventAt, now)) return { error: 'time' };
  const date = new Date(timestamp + KST_OFFSET).toISOString().slice(0, 19);
  return {
    reminder: { reminderAt: `${date}+09:00`, title, message },
    gaDays: dayOption.gaDays,
  };
};
