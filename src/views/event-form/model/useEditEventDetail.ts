'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { eventDetailQueryKey, getEventDetail, hasEventEnded } from '@/entities/event';
import { isSessionError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import { getEditEventFailure } from './editEventForm';
import { useEventFormClock } from './useEventFormClock';

export const useEditEventDetail = (eventId: string) => {
  const router = useRouter();
  const { showToast } = useToast();
  const handled = useRef(false);
  const { now } = useEventFormClock();
  const query = useQuery({
    queryKey: eventDetailQueryKey(eventId),
    queryFn: ({ signal }) => getEventDetail(eventId, signal),
    retry: false,
    retryOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const ended = Boolean(
    query.data && (query.data.status === 'DONE' || (now && hasEventEnded(query.data.eventAt, now))),
  );
  const failure = getEditEventFailure(query.error);
  const destination = ended ? 'event' : failure?.destination;
  const message = ended ? '종료된 이벤트는 수정할 수 없어요.' : failure?.message;
  useEffect(() => {
    if (handled.current || !destination) return;
    handled.current = true;
    if (message) showToast(message);
    router.replace(destination === 'event' ? ROUTES.event(eventId) : ROUTES.memberHome);
  }, [destination, eventId, message, router, showToast]);
  return {
    data: query.data,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
    leaving: Boolean(destination) || isSessionError(query.error),
  };
};
