'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { eventDetailQueryOptions, hasEventEnded, hasEventIdFormat } from '@/entities/event';
import { isSessionError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import { EVENT_NOT_FOUND_FAILURE, getEditEventFailure } from './editEventForm';
import { useEventFormClock } from './useEventFormClock';

export const useEditEventDetail = (eventId: string) => {
  const router = useRouter();
  const { showToast } = useToast();
  const handled = useRef(false);
  const { now } = useEventFormClock();
  // 형식이 틀린 id는 요청 없이 없는 이벤트로 처리합니다. (6-1·1-3 상세와 같은 기준)
  const isValidId = hasEventIdFormat(eventId);
  const query = useQuery({
    ...eventDetailQueryOptions(eventId),
    enabled: isValidId,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const ended = Boolean(query.data && now && hasEventEnded(query.data.eventAt, now));
  const failure = isValidId ? getEditEventFailure(query.error) : EVENT_NOT_FOUND_FAILURE;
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
    // 세션 만료(401)는 MemberGuard가 로그인 화면으로 보내므로 다시 불러오기를 띄우지 않습니다.
    leaving: Boolean(destination) || isSessionError(query.error),
  };
};
