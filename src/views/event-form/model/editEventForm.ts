import type { EventDetail, UpdateEventRequest } from '@/entities/event';
import { isApiError } from '@/shared/api/apiError';

import { type EventFormValues, getEventAt } from './eventForm';

export const getEditFormValues = (event: EventDetail): EventFormValues => ({
  title: event.title,
  date: event.eventAt.slice(0, 10),
  time: event.eventAt.slice(11, 16),
  place: event.place,
  fee: event.fee === null ? '' : String(event.fee),
  settlementInfo: event.settlementInfo ?? '',
  rsvpDeadline: event.rsvpDeadline,
});

export const getUpdateEventRequest = (
  values: EventFormValues,
  original: EventDetail,
  photoRemoved: boolean,
): UpdateEventRequest | null => {
  const eventAt = getEventAt(values.date, values.time);
  if (!eventAt) return null;
  return {
    title: values.title.trim(),
    // 분 단위 입력을 바꾸지 않았다면 응답의 초·오프셋도 그대로 유지합니다.
    eventAt:
      eventAt === getEventAt(original.eventAt.slice(0, 10), original.eventAt.slice(11, 16))
        ? original.eventAt
        : eventAt,
    place: values.place.trim(),
    fee: values.fee === '' ? null : Number(values.fee),
    settlementInfo: values.settlementInfo.trim() || null,
    rsvpDeadline: values.rsvpDeadline,
    photoKey: photoRemoved ? null : original.photoKey,
  };
};

export const EVENT_NOT_FOUND_FAILURE = {
  destination: 'home',
  message: '존재하지 않거나 보관 기간이 만료된 이벤트예요.',
} as const;

// 조회·저장 모두 같은 확정 문구와 복귀 정책을 사용합니다.
export const getEditEventFailure = (error: unknown) => {
  const code = isApiError(error) ? error.code : null;
  if (code === 'EVENT_ENDED')
    return { destination: 'event', message: '종료된 이벤트는 수정할 수 없어요.' } as const;
  if (code === 'EVENT_NOT_FOUND') return EVENT_NOT_FOUND_FAILURE;
  if (code === 'FORBIDDEN') return { destination: 'home', message: null } as const;
  return null;
};
