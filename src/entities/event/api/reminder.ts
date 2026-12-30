import { queryOptions } from '@tanstack/react-query';

import { axiosInstance } from '@/shared/api/axiosInstance';

import type { EventReminder } from '../model/reminder';

export const reminderQueryKey = (eventId: string) => ['events', eventId, 'reminder'] as const;
const getReminderBody = ({ reminderAt, title, message }: EventReminder): EventReminder => ({
  reminderAt,
  title,
  message,
});

// API-14 회원 리마인드 조회 (GET /api/v1/events/{eventId}/reminder). 204는 설정 없음입니다.
export const getEventReminder = (
  eventId: string,
  signal?: AbortSignal,
): Promise<EventReminder | null> =>
  axiosInstance
    .get<EventReminder>(`/v1/events/${encodeURIComponent(eventId)}/reminder`, { signal })
    .then(({ status, data }) => (status === 204 ? null : data));

// API-14 회원 리마인드 설정 (PUT /api/v1/events/{eventId}/reminder). 공용 인터셉터에서 CSRF를 전달합니다.
export const saveEventReminder = (
  eventId: string,
  reminder: EventReminder,
): Promise<EventReminder> =>
  axiosInstance
    .put<EventReminder>(
      `/v1/events/${encodeURIComponent(eventId)}/reminder`,
      getReminderBody(reminder),
    )
    .then(({ data }) => data);

// API-14 라이트 리마인드 조회 (GET /api/v1/host/reminder). 관리 코드는 헤더로만 전달합니다.
export const getHostReminder = (
  hostCode: string,
  signal?: AbortSignal,
): Promise<EventReminder | null> =>
  axiosInstance
    .get<EventReminder>('/v1/host/reminder', { signal, headers: { 'X-Host-Code': hostCode } })
    .then(({ status, data }) => (status === 204 ? null : data));

// API-14 라이트 리마인드 설정 (PUT /api/v1/host/reminder). 관리 코드는 헤더로만 전달합니다.
export const saveHostReminder = (
  hostCode: string,
  reminder: EventReminder,
): Promise<EventReminder> =>
  axiosInstance
    .put<EventReminder>('/v1/host/reminder', getReminderBody(reminder), {
      headers: { 'X-Host-Code': hostCode },
    })
    .then(({ data }) => data);

export const eventReminderQueryOptions = (eventId: string) =>
  queryOptions({
    queryKey: reminderQueryKey(eventId),
    queryFn: ({ signal }) => getEventReminder(eventId, signal),
  });

// 정산 리마인드 조회 (GET /api/v1/events/{eventId}/settlement-reminder). 회원 전용이며 204는 설정 없음입니다.
export const getSettlementReminder = (
  eventId: string,
  signal?: AbortSignal,
): Promise<EventReminder | null> =>
  axiosInstance
    .get<EventReminder>(`/v1/events/${encodeURIComponent(eventId)}/settlement-reminder`, { signal })
    .then(({ status, data }) => (status === 204 ? null : data));

// 정산 리마인드 설정 (PUT /api/v1/events/{eventId}/settlement-reminder). 공용 인터셉터에서 CSRF를 전달합니다.
export const saveSettlementReminder = (
  eventId: string,
  reminder: EventReminder,
): Promise<EventReminder> =>
  axiosInstance
    .put<EventReminder>(
      `/v1/events/${encodeURIComponent(eventId)}/settlement-reminder`,
      getReminderBody(reminder),
    )
    .then(({ data }) => data);

export const settlementReminderQueryOptions = (eventId: string) =>
  queryOptions({
    queryKey: ['events', eventId, 'settlement-reminder'] as const,
    queryFn: ({ signal }) => getSettlementReminder(eventId, signal),
  });

// 관리 코드는 캐시 키에 넣지 않으므로 화면 진입마다 새 scope로 조회합니다.
export const hostReminderQueryOptions = (hostCode: string, scope: string) =>
  queryOptions({
    queryKey: ['host', 'reminder', scope] as const,
    queryFn: ({ signal }) => getHostReminder(hostCode, signal),
  });
