import { isApiError } from '@/shared/api/apiError';

import { REMINDER_KIND_META, type ReminderKind } from './reminderKind';

// 발송 완료·발송 중. 게스트·정산 리마인드가 같은 문구를 씁니다.
const REMINDER_CONFLICT_MESSAGES: Readonly<Record<string, string>> = {
  REMINDER_ALREADY_SENT: '이미 발송이 완료된 리마인드예요.',
  REMINDER_DISPATCH_STARTED: '리마인드를 발송하고 있어 수정할 수 없어요.',
};

// 예약 마감·발송 완료·발송 중. 안내 토스트를 띄우고 이전 화면(4-2·1-3)으로 돌아가 최신 상태를 다시 봅니다.
export const getReminderConflictMessage = (error: unknown, kind: ReminderKind): string | null => {
  if (!isApiError(error) || error.code === null) return null;
  if (error.code === 'REMINDER_CLOSED') return REMINDER_KIND_META[kind].closedMessage;
  return Object.hasOwn(REMINDER_CONFLICT_MESSAGES, error.code)
    ? REMINDER_CONFLICT_MESSAGES[error.code]
    : null;
};

export const hasReminderConflict = (error: unknown, kind: ReminderKind) =>
  getReminderConflictMessage(error, kind) !== null;
