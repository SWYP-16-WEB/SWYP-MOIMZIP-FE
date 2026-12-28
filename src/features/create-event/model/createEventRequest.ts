import type { CreateEventRequest } from '@/entities/event';

import type { CreateEventDraft } from './createEventDraft';

// 화면용 날짜·사진 URL·항목 id·추천 이력을 요청 본문에서 제외합니다. 체크리스트와 정산 리마인드는 회원만 보냅니다.
export const getCreateEventRequest = (
  draft: CreateEventDraft,
  isMember: boolean,
): CreateEventRequest | null => {
  if (!draft.eventType || !draft.eventAt || (draft.reminder && !draft.reminder.reminderAt))
    return null;
  return {
    eventType: draft.eventType,
    customEventType: draft.eventType === 'CUSTOM' ? (draft.customEventType ?? draft.title) : null,
    title: draft.title,
    eventAt: draft.eventAt,
    place: draft.place,
    rsvpDeadline: draft.rsvpDeadline,
    settlementInfo: draft.settlementInfo,
    fee: draft.fee,
    photoKey: draft.photoKey,
    ...(isMember
      ? {
          checklistItems: draft.checklistItems.map(({ content, memo, purchaseUrl, isDone }) => ({
            content,
            memo,
            purchaseUrl,
            isDone,
          })),
          ...(draft.settlementReminder ? { settlementReminder: draft.settlementReminder } : {}),
        }
      : {}),
    ...(draft.reminder?.reminderAt
      ? { reminder: { ...draft.reminder, reminderAt: draft.reminder.reminderAt } }
      : {}),
  };
};
