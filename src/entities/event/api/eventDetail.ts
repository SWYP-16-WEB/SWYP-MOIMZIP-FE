import { queryOptions } from '@tanstack/react-query';

import { ApiError } from '@/shared/api/apiError';
import { axiosInstance } from '@/shared/api/axiosInstance';

import { type EventDetail, hasEventEnded, type UpdateEventRequest } from '../model/eventDetail';
import { getMockEventPhotoUrl } from './eventPhoto';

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

// 아래는 API-05 초대장 수정 연동 전 목업입니다. 수정 전 값은 실제 상세(API-09)에서 읽고, 수정 결과는 새로고침하면 사라집니다.
const updatedEvents = new Map<string, EventDetail>();
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 350));
const fail = (code: string | null): never => {
  throw new ApiError({ code, status: null, message: code ?? 'Mock request failed', errors: [] });
};
// 개발용 분기: ?edit=save-error
const isSaveErrorScenario = () =>
  process.env.NODE_ENV === 'development' &&
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('edit') === 'save-error';

export const updateEvent = async (
  eventId: string,
  request: UpdateEventRequest,
): Promise<EventDetail> => {
  await wait();
  if (isSaveErrorScenario()) return fail(null);
  const current = updatedEvents.get(eventId) ?? (await getEventDetail(eventId));
  if (hasEventEnded(current.eventAt)) return fail('EVENT_ENDED');
  const changed = Date.parse(current.eventAt) !== Date.parse(request.eventAt);
  if (changed && Date.parse(request.eventAt) <= Date.now()) return fail('VALIDATION_FAILED');
  const photoUrl =
    request.photoKey === current.photoKey
      ? current.photoUrl
      : getMockEventPhotoUrl(request.photoKey);
  const updated: EventDetail = {
    ...current,
    ...request,
    photoUrl,
    edited: true,
    attendingCount: null,
    rsvpDeadline:
      changed && request.rsvpDeadline && request.rsvpDeadline > request.eventAt.slice(0, 10)
        ? null
        : request.rsvpDeadline,
  };
  updatedEvents.set(eventId, updated);
  return { ...updated };
};
