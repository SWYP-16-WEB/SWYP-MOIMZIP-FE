import type { Invitation } from '@/entities/event';
import type { CreateEventDraft, CreateEventResult } from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';

// 빈 draft를 임의의 예시 초대장으로 대체하지 않습니다.
export const getPreviewInvitation = (
  draft: CreateEventDraft,
  localPhotoUrl: string | null,
): Invitation | null => {
  if (
    !draft.eventType ||
    !draft.title.trim() ||
    !draft.place.trim() ||
    !draft.eventAt ||
    !Number.isFinite(Date.parse(draft.eventAt))
  )
    return null;
  return {
    eventType: draft.eventType,
    customEventType: draft.eventType === 'CUSTOM' ? draft.title : null,
    title: draft.title,
    eventAt: draft.eventAt,
    place: draft.place,
    photoUrl: localPhotoUrl ?? draft.photoUrl,
    fee: draft.fee,
    settlementInfo: draft.settlementInfo,
    edited: false,
  };
};

export const getPreviewBackPath = (from: string | null) =>
  from === 'checklist' ? ROUTES.createChecklist : ROUTES.createOption;

// 실제 초대장 조회·공유에 사용할 수 없는 퍼블리싱용 응답입니다.
export const getMockCreateEventResult = (isMember: boolean): CreateEventResult => ({
  eventId: 97,
  shareCode: 'preview0000000000097',
  hostCode: isMember ? null : 'ABCDEFGHJKLMNPQR',
});
