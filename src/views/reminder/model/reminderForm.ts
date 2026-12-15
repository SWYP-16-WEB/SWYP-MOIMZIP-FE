import type { EventReminder } from '@/entities/event';
import { isApiError } from '@/shared/api/apiError';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const KST_OFFSET = 9 * HOUR;
export const REMINDER_DAYS = [7, 3, 1, 0] as const;

export const REMINDER_HOURS = Array.from({ length: 12 }, (_, index) => ({
  value: String(index + 1),
  label: `${index + 1}시`,
}));
export const REMINDER_LIMITS = { title: 28, message: 81 } as const;

export const REMINDER_MESSAGES = {
  required: '발송 일시와 보낼 문구를 모두 입력해 주세요.',
  time: '현재 시각 이후, 행사 시작 전으로만 설정할 수 있어요.',
} as const;

export type ReminderField = keyof EventReminder;
const REMINDER_FIELDS: readonly ReminderField[] = ['reminderAt', 'title', 'message'];

// 서버 VALIDATION_FAILED의 errors[].field 중 리마인드 입력칸만 고릅니다. 같은 필드가 여러 번 와도 한 번만 담깁니다.
export const getInvalidReminderFields = (error: unknown): ReminderField[] =>
  isApiError(error) && error.code === 'VALIDATION_FAILED'
    ? REMINDER_FIELDS.filter((field) => error.errors.some((item) => item.field === field))
    : [];

export interface ReminderFormValues {
  days: number | null;
  meridiem: 'AM' | 'PM' | null;
  hour: string | null;
  minute: string;
  title: string;
  message: string;
}

const getDayStart = (time: number) => Math.floor((time + KST_OFFSET) / DAY) * DAY - KST_OFFSET;
const getReminderDay = (eventAt: string, days: number) =>
  getDayStart(Date.parse(eventAt)) - days * DAY;
export const hasReminderDay = (eventAt: string, days: number, now: number) =>
  getReminderDay(eventAt, days) >= getDayStart(now);

export const createReminderForm = (
  eventAt: string,
  reminder: EventReminder | null,
): ReminderFormValues => {
  const timestamp = reminder ? Date.parse(reminder.reminderAt) : NaN;
  if (!Number.isFinite(timestamp))
    return { days: null, meridiem: null, hour: null, minute: '00', title: '', message: '' };
  const date = new Date(timestamp + KST_OFFSET);
  const hour = date.getUTCHours();
  const days = (getDayStart(Date.parse(eventAt)) - getDayStart(timestamp)) / DAY;
  return {
    days: REMINDER_DAYS.find((option) => option === days) ?? null,
    meridiem: hour >= 12 ? 'PM' : 'AM',
    hour: String(hour % 12 || 12),
    minute: String(date.getUTCMinutes()).padStart(2, '0'),
    title: reminder?.title ?? '',
    message: reminder?.message ?? '',
  };
};

export const getReminderSubmission = (
  values: ReminderFormValues,
  eventAt: string,
  now: number,
):
  | { reminder: EventReminder; daysBefore: (typeof REMINDER_DAYS)[number]; error?: never }
  | { reminder?: never; error: keyof typeof REMINDER_MESSAGES } => {
  const { days, meridiem, hour, minute, title, message } = values;
  const daysBefore = REMINDER_DAYS.find((day) => day === days);
  if (daysBefore === undefined) return { error: 'required' };
  const hasDateTime =
    (meridiem === 'AM' || meridiem === 'PM') &&
    hour !== null &&
    REMINDER_HOURS.some((option) => option.value === hour) &&
    /^[0-5]0$/.test(minute);
  const hasMessage =
    Boolean(title.trim()) &&
    Boolean(message.trim()) &&
    title.length <= REMINDER_LIMITS.title &&
    message.length <= REMINDER_LIMITS.message;
  if (!hasDateTime || !hasMessage) return { error: 'required' };
  const hours = (Number(hour) % 12) + (meridiem === 'PM' ? 12 : 0);
  const timestamp = getReminderDay(eventAt, daysBefore) + hours * HOUR + Number(minute) * MINUTE;
  if (!Number.isFinite(timestamp) || timestamp <= now || timestamp >= Date.parse(eventAt))
    return { error: 'time' };
  const date = new Date(timestamp + KST_OFFSET).toISOString().slice(0, 19);
  return { reminder: { reminderAt: `${date}+09:00`, title, message }, daysBefore };
};
