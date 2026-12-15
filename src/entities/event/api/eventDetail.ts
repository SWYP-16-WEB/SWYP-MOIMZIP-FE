import { axiosInstance } from '@/shared/api/axiosInstance';

import type { EventDetail, UpdateEventRequest } from '../model/eventDetail';

export const eventDetailQueryKey = (eventId: string) => ['events', eventId, 'detail'] as const;

// API-09 내 모임 상세 (GET /api/v1/events/{eventId}). 수정 화면도 같은 응답을 사용합니다.
export const getEventDetail = (eventId: string, signal?: AbortSignal): Promise<EventDetail> =>
  axiosInstance
    .get<EventDetail>(`/v1/events/${encodeURIComponent(eventId)}`, { signal })
    .then(({ data }) => data);

// API-05 초대장 수정 (PUT /api/v1/events/{eventId}). 선택값도 모두 보내며, null은 삭제입니다.
export const updateEvent = (
  eventId: string,
  { title, eventAt, place, rsvpDeadline, settlementInfo, fee, photoKey }: UpdateEventRequest,
): Promise<EventDetail> =>
  axiosInstance
    .put<EventDetail>(`/v1/events/${encodeURIComponent(eventId)}`, {
      title,
      eventAt,
      place,
      rsvpDeadline,
      settlementInfo,
      fee,
      photoKey,
    })
    .then(({ data }) => data);
