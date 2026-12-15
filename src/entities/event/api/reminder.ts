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

// API-14 라이트 리마인드 설정 (PUT /api/v1/host/reminder). Axios의 false 값은 CSRF 자동 추가도 막습니다.
export const saveHostReminder = (
  hostCode: string,
  reminder: EventReminder,
): Promise<EventReminder> =>
  axiosInstance
    .put<EventReminder>('/v1/host/reminder', getReminderBody(reminder), {
      headers: { 'X-Host-Code': hostCode, 'X-XSRF-TOKEN': false },
    })
    .then(({ data }) => data);
