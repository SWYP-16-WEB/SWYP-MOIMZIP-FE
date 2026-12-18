import { isApiError } from '@/shared/api/apiError';

// 예약 마감·발송 완료·발송 중. 안내 토스트를 띄우고 4-2로 돌아가 최신 상태를 다시 봅니다.
const REMINDER_CONFLICT_MESSAGES: Readonly<Record<string, string>> = {
  REMINDER_CLOSED: '행사가 시작되어 리마인드를 설정할 수 없어요.',
  REMINDER_ALREADY_SENT: '이미 발송이 완료된 리마인드예요.',
  REMINDER_DISPATCH_STARTED: '리마인드를 발송하고 있어 수정할 수 없어요.',
};

export const getReminderConflictMessage = (error: unknown): string | null =>
  isApiError(error) && error.code !== null && Object.hasOwn(REMINDER_CONFLICT_MESSAGES, error.code)
    ? REMINDER_CONFLICT_MESSAGES[error.code]
    : null;

export const hasReminderConflict = (error: unknown) => getReminderConflictMessage(error) !== null;
