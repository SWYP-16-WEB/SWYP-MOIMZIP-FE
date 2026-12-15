import { isApiError } from '@/shared/api/apiError';

// 예약 마감·발송 완료·발송 중. 4-2로 돌아가 최신 상태를 다시 봅니다.
const REMINDER_CONFLICT_CODES: readonly string[] = [
  'REMINDER_CLOSED',
  'REMINDER_ALREADY_SENT',
  'REMINDER_DISPATCH_STARTED',
];

export const hasReminderConflict = (error: unknown) =>
  isApiError(error) && error.code !== null && REMINDER_CONFLICT_CODES.includes(error.code);
