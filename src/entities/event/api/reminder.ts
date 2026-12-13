import { ApiError } from '@/shared/api/apiError';

import type { EventReminder } from '../model/reminder';

type ReminderMockCode = 'REMINDER_CLOSED' | 'REMINDER_ALREADY_SENT' | 'REMINDER_DISPATCH_STARTED';
const savedReminders = new Map<string, EventReminder>();

// 개발용 분기: ?reminder=existing|closed|sent|dispatching|load-error|save-error
const getScenario = () =>
  process.env.NODE_ENV === 'development' && typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('reminder')
    : null;
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 350));
const throwConflict = (code: ReminderMockCode): never => {
  throw new ApiError({ status: 409, code, message: code, errors: [] });
};
const readReminder = async (key: string): Promise<EventReminder | null> => {
  await wait();
  const scenario = getScenario();
  if (scenario === 'closed') throwConflict('REMINDER_CLOSED');
  if (scenario === 'load-error')
    throw new ApiError({
      status: null,
      code: null,
      message: 'Reminder mock read failed',
      errors: [],
    });
  const saved = savedReminders.get(key);
  if (saved) return { ...saved };
  if (scenario !== 'existing' && scenario !== 'sent' && scenario !== 'dispatching') return null;
  const date = new Date(Date.now() + 4 * 86_400_000 + 9 * 3_600_000).toISOString().slice(0, 10);
  return {
    reminderAt: `${date}T13:30:00+09:00`,
    title: '제목: 모임 일정 리마인드',
    message:
      '안녕하세요, 스위프의 생일파티가 곧 시작돼요.\n즐거운 시간을 함께할 준비 되셨나요?\n곧 만나요!',
  };
};
const writeReminder = async (key: string, reminder: EventReminder): Promise<EventReminder> => {
  await wait();
  const scenario = getScenario();
  if (scenario === 'closed') throwConflict('REMINDER_CLOSED');
  if (scenario === 'sent') throwConflict('REMINDER_ALREADY_SENT');
  if (scenario === 'dispatching') throwConflict('REMINDER_DISPATCH_STARTED');
  if (scenario === 'save-error')
    throw new ApiError({
      status: null,
      code: null,
      message: 'Reminder mock write failed',
      errors: [],
    });
  const saved = {
    reminderAt: reminder.reminderAt,
    title: reminder.title,
    message: reminder.message,
  };
  savedReminders.set(key, saved);
  return { ...saved };
};

export const reminderQueryKey = (eventId: string) => ['events', eventId, 'reminder'] as const;
// API-14 GET /api/v1/events/{eventId}/reminder. 퍼블리싱 목업이며 실제 요청은 하지 않습니다.
export const getEventReminder = (eventId: string) => readReminder(`event:${eventId}`);
// API-14 PUT /api/v1/events/{eventId}/reminder. 실제 연동 시 CSRF 헤더가 필요합니다.
export const saveEventReminder = (eventId: string, reminder: EventReminder) =>
  writeReminder(`event:${eventId}`, reminder);
// API-14 GET·PUT /api/v1/host/reminder. 실제 연동 시 hostCode는 X-Host-Code 헤더에만 전달합니다.
export const getHostReminder = (hostCode: string) => readReminder(`host:${hostCode}`);
export const saveHostReminder = (hostCode: string, reminder: EventReminder) =>
  writeReminder(`host:${hostCode}`, reminder);
