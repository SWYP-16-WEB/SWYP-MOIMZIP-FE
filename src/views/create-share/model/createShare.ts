import type { Invitation } from '@/entities/event';
import type { CreateEventDraft } from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';

export const getShareInvitation = (draft: CreateEventDraft): Invitation | null => {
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
    photoUrl: draft.photoUrl,
    fee: draft.fee,
    settlementInfo: draft.settlementInfo,
    edited: false,
  };
};

// 공유 주소에는 공개 코드만 포함하며 관리 코드는 넣지 않습니다.
export const getInvitationShareUrl = (shareCode: string, origin: string) =>
  new URL(ROUTES.invitation(encodeURIComponent(shareCode)), origin).href;
