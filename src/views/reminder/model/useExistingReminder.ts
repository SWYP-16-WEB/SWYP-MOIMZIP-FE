'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef } from 'react';

import {
  type EventReminder,
  getEventReminder,
  getHostReminder,
  reminderQueryKey,
  saveEventReminder,
  saveHostReminder,
} from '@/entities/event';
import { ApiError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';

export type ReminderTarget =
  { kind: 'member'; eventId: string } | { kind: 'host'; hostCode: string };
const hasReminderConflict = (error: unknown) =>
  error instanceof ApiError &&
  error.code !== null &&
  ['REMINDER_CLOSED', 'REMINDER_ALREADY_SENT', 'REMINDER_DISPATCH_STARTED'].includes(error.code);

export const useExistingReminder = (target: ReminderTarget, eventAt: string) => {
  const router = useRouter();
  const active = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  const queryClient = useQueryClient();
  // 관리 코드는 캐시 키·URL에 넣지 않습니다. 라이트 호스트 화면은 진입마다 새 scope로 조회합니다.
  const hostScope = useId();
  const queryKey =
    target.kind === 'member' ? reminderQueryKey(target.eventId) : ['host', 'reminder', hostScope];
  const backHref = target.kind === 'member' ? ROUTES.eventRsvps(target.eventId) : ROUTES.hostRsvps;
  const query = useQuery({
    queryKey,
    queryFn: () =>
      target.kind === 'member'
        ? getEventReminder(target.eventId)
        : getHostReminder(target.hostCode),
    retry: false,
    retryOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const handleBack = () => router.replace(backHref);
  useEffect(() => {
    let timer: number;
    const checkEventStart = () => {
      const remaining = Date.parse(eventAt) - Date.now();
      // 조회 시점뿐 아니라 편집 중 행사 시작 시각을 지나도 수정 화면을 종료합니다.
      if (hasReminderConflict(query.error) || remaining <= 0) {
        router.replace(backHref);
        router.refresh();
      } else if (Number.isFinite(remaining)) {
        // setTimeout의 약 24.8일 상한을 넘는 행사도 조기 종료하지 않습니다.
        timer = window.setTimeout(checkEventStart, Math.min(remaining, 2_147_483_647));
      }
    };
    checkEventStart();
    return () => window.clearTimeout(timer);
  }, [query.error, eventAt, router, backHref]);
  const mutation = useMutation({
    mutationKey: [...queryKey, 'save'],
    mutationFn: (reminder: EventReminder) =>
      target.kind === 'member'
        ? saveEventReminder(target.eventId, reminder)
        : saveHostReminder(target.hostCode, reminder),
    retry: false,
    onSuccess: (reminder) => {
      queryClient.setQueryData(queryKey, reminder);
      if (active.current) {
        router.replace(backHref);
        router.refresh();
      }
    },
    onError: (error) => {
      if (hasReminderConflict(error)) {
        void queryClient.invalidateQueries({ queryKey, refetchType: 'none' });
        if (active.current) {
          router.replace(backHref);
          router.refresh();
        }
      }
    },
  });
  return {
    data: query.data,
    isPending: query.isPending,
    isFetching: query.isFetching,
    isError: query.isError,
    refetch: query.refetch,
    handleBack,
    handleSave: mutation.mutateAsync,
  };
};
