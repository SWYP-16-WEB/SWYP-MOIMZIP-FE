import type { EventType } from '@/entities/event';
import { type GaEventParams, trackEvent } from '@/shared/analytics';

import type { CreateEventDraft } from './createEventDraft';

type CreationParams = GaEventParams['complete_event_creation'];
// 요청 시점의 제출값을 넘깁니다. usedAi는 옵션/추천 사용 이력으로 판단하며 현재 항목 수로 추정하지 않습니다.
export type CreateEventAnalyticsInput = Partial<
  Pick<CreateEventDraft, 'photoKey' | 'fee' | 'settlementInfo' | 'reminder'>
> & {
  eventType: EventType;
  userType: CreationParams['user_type'];
  usedAi: boolean;
};

// API-01 성공(201) 콜백에서만 호출합니다. 목업 완료·sessionStorage 저장 성공은 호출 대상이 아닙니다.
export const trackCreateEventSuccess = ({
  eventType,
  userType,
  photoKey,
  fee,
  settlementInfo,
  reminder,
  usedAi,
}: CreateEventAnalyticsInput) => {
  trackEvent('complete_event_creation', {
    user_type: userType,
    event_type: eventType,
    has_photo: Boolean(photoKey),
    has_fee: typeof fee === 'number' && fee > 0,
    has_account: Boolean(settlementInfo?.trim()),
    has_remind: Boolean(reminder),
    used_ai: usedAi,
  });
};
