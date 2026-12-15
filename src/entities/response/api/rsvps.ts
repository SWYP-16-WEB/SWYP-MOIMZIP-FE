import { queryOptions } from '@tanstack/react-query';

import { axiosInstance } from '@/shared/api/axiosInstance';

import type { EventRsvps } from '../model/types';

export const eventRsvpsQueryKey = (eventId: string) => ['events', eventId, 'rsvps'] as const;

export const hostRsvpsQueryKey = ['host', 'rsvps'] as const;

// API-08 참석현황 (회원 호스트) (GET /api/v1/events/{eventId}/rsvps)
export const getEventRsvps = async (eventId: string): Promise<EventRsvps> => {
  const { data } = await axiosInstance.get<EventRsvps>(
    `/v1/events/${encodeURIComponent(eventId)}/rsvps`,
  );
  return data;
};

// API-10 참석현황 (라이트 호스트) (GET /api/v1/host/rsvps)
export const getHostRsvps = async (hostCode: string): Promise<EventRsvps> => {
  const { data } = await axiosInstance.get<EventRsvps>('/v1/host/rsvps', {
    headers: { 'X-Host-Code': hostCode },
  });
  return data;
};

export const eventRsvpsQueryOptions = (eventId: string) =>
  queryOptions({
    queryKey: eventRsvpsQueryKey(eventId),
    queryFn: () => getEventRsvps(eventId),
  });

export const hostRsvpsQueryOptions = (hostCode: string) =>
  queryOptions({
    queryKey: hostRsvpsQueryKey,
    queryFn: () => getHostRsvps(hostCode),
  });
