import { queryOptions } from '@tanstack/react-query';

import { axiosInstance } from '@/shared/api/axiosInstance';

import type { EventDetail, UpdateEventRequest } from '../model/eventDetail';

export const eventDetailQueryKey = (eventId: string) => ['events', eventId, 'detail'] as const;

// API-09 내 모임 상세 (GET /api/v1/events/{eventId}). 6-1 나의 초대장·1-3 완료된 이벤트가 status로 나눠 씁니다.
export const getEventDetail = async (eventId: string): Promise<EventDetail> => {
  const { data } = await axiosInstance.get<EventDetail>(
    `/v1/events/${encodeURIComponent(eventId)}`,
  );
  return data;
};

export const eventDetailQueryOptions = (eventId: string) =>
  queryOptions({
    queryKey: eventDetailQueryKey(eventId),
    queryFn: () => getEventDetail(eventId),
  });

// API-05 초대장 수정 (PUT /api/v1/events/{eventId}). 선택값도 항상 함께 보내며, null은 삭제입니다.
// 응답은 상세(API-09)와 같은 모양이라 상세 캐시에 그대로 넣습니다. CSRF 헤더는 공용 인터셉터가 붙입니다.
export const updateEvent = async (
  eventId: string,
  { title, eventAt, place, rsvpDeadline, settlementInfo, fee, photoKey }: UpdateEventRequest,
): Promise<EventDetail> => {
  const { data } = await axiosInstance.put<EventDetail>(
    `/v1/events/${encodeURIComponent(eventId)}`,
    { title, eventAt, place, rsvpDeadline, settlementInfo, fee, photoKey },
  );
  return data;
};
