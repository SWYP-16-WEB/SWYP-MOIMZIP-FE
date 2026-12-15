'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo, useRef } from 'react';

import { clearHostCode } from '@/entities/event';
import { getRsvpsRedirect, hasRetryableRsvpsError, useRsvpsRedirect } from '@/entities/response';
import { ApiError, isSessionError } from '@/shared/api/apiError';

import { getReminderTargetApi, type ReminderTarget } from './reminderTarget';
import { useLeaveWhenEventStarts } from './useLeaveWhenEventStarts';

const hasReminderConflict = (error: unknown) =>
  error instanceof ApiError &&
  error.code !== null &&
  ['REMINDER_CLOSED', 'REMINDER_ALREADY_SENT', 'REMINDER_DISPATCH_STARTED'].includes(error.code);

// API-14에 행사 시각이 없어 API-08·10을 함께 조회해 예약 가능 기간을 확인합니다.
export const useExistingReminder = (target: ReminderTarget) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const hostScope = useId();
  const api = useMemo(() => getReminderTargetApi(target, hostScope), [target, hostScope]);
  const { backHref } = api;
  const active = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  const reminderQuery = useQuery({
    queryKey: api.reminderQueryKey,
    queryFn: ({ signal }) => api.getReminder(signal),
    gcTime: api.viewer === 'host' ? 0 : undefined,
    retry: false,
    retryOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const rsvpsQuery = useQuery({
    // 라이트 호스트는 코드를 키에 넣지 않고 화면별로 분리해 다른 코드의 캐시를 쓰지 않습니다.
    queryKey: api.viewer === 'host' ? [...api.rsvpsQueryKey, hostScope] : api.rsvpsQueryKey,
    queryFn: api.getRsvps,
    gcTime: api.viewer === 'host' ? 0 : undefined,
    retry: false,
    retryOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const refreshAndLeave = useCallback(() => {
    // router.refresh만으로 TanStack Query 캐시가 갱신되지는 않습니다.
    void queryClient.invalidateQueries({ queryKey: api.rsvpsQueryKey, refetchType: 'none' });
    router.replace(backHref);
  }, [queryClient, api.rsvpsQueryKey, backHref, router]);

  const mutation = useMutation({
    mutationKey: [...api.reminderQueryKey, 'save'],
    mutationFn: api.saveReminder,
    retry: false,
    onMutate: () => ({
      query: queryClient.getQueryCache().find({ queryKey: api.reminderQueryKey, exact: true }),
    }),
    onSuccess: async (reminder, _variables, context) => {
      await queryClient.cancelQueries({ queryKey: api.reminderQueryKey, exact: true });
      // 로그아웃 등으로 삭제한 캐시를 늦은 저장 응답으로 복구하지 않습니다.
      if (
        context?.query &&
        queryClient.getQueryCache().find({ queryKey: api.reminderQueryKey, exact: true }) ===
          context.query
      )
        queryClient.setQueryData(api.reminderQueryKey, reminder);
      if (active.current) refreshAndLeave();
      else void queryClient.invalidateQueries({ queryKey: api.rsvpsQueryKey });
    },
    onError: (error) => {
      // 브라우저 뒤로 가기로 이미 이탈했어도 현재 참석현황의 버튼을 갱신합니다.
      if (active.current || !hasReminderConflict(error)) return;
      void queryClient.invalidateQueries({ queryKey: api.reminderQueryKey, refetchType: 'none' });
      void queryClient.invalidateQueries({ queryKey: api.rsvpsQueryKey });
    },
  });
  const errors = [reminderQuery.error, rsvpsQuery.error, mutation.error];
  const redirectError = errors.find((error) => getRsvpsRedirect(error, api.viewer));
  useRsvpsRedirect(redirectError, api.viewer, api.viewer === 'host' ? clearHostCode : undefined);
  const conflict = errors.find(hasReminderConflict);
  const hasSessionError = errors.some(isSessionError);
  useLeaveWhenEventStarts(
    redirectError || hasSessionError ? undefined : rsvpsQuery.data?.eventAt,
    refreshAndLeave,
  );
  useEffect(() => {
    // 코드 만료·권한 오류의 이동을 리마인드 충돌 이동으로 덮어쓰지 않습니다.
    if (!conflict || redirectError || hasSessionError) return;
    void queryClient.invalidateQueries({ queryKey: api.reminderQueryKey, refetchType: 'none' });
    refreshAndLeave();
  }, [
    conflict,
    redirectError,
    hasSessionError,
    queryClient,
    api.reminderQueryKey,
    refreshAndLeave,
  ]);

  const isBlocked = Boolean(redirectError || conflict) || hasSessionError;
  const isLoadError =
    !isBlocked &&
    [reminderQuery.error, rsvpsQuery.error].some(
      (error) => error && !hasReminderConflict(error) && hasRetryableRsvpsError(error, api.viewer),
    );
  // 실패한 요청만 수동으로 다시 조회합니다. 관리 코드 요청은 자동 재시도하지 않습니다.
  const retry = () => {
    if (isBlocked) return;
    if (reminderQuery.isError && !reminderQuery.isFetching) void reminderQuery.refetch();
    if (rsvpsQuery.isError && !rsvpsQuery.isFetching) void rsvpsQuery.refetch();
  };
  return {
    eventAt: rsvpsQuery.data?.eventAt,
    reminder: reminderQuery.data,
    isFetching: reminderQuery.isFetching || rsvpsQuery.isFetching,
    isLoadError,
    isBlocked,
    retry,
    handleBack: () => router.replace(backHref),
    handleSave: mutation.mutateAsync,
  };
};
