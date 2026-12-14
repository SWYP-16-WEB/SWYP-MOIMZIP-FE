'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef } from 'react';

import { clearHostCode } from '@/entities/event';
import { hasRetryableRsvpsError, useRsvpsRedirect } from '@/entities/response';
import { ApiError } from '@/shared/api/apiError';

import { getReminderTargetApi, type ReminderTarget } from './reminderTarget';
import { useLeaveWhenEventStarts } from './useLeaveWhenEventStarts';

const hasReminderConflict = (error: unknown) =>
  error instanceof ApiError &&
  error.code !== null &&
  ['REMINDER_CLOSED', 'REMINDER_ALREADY_SENT', 'REMINDER_DISPATCH_STARTED'].includes(error.code);

// 2-3 기존 리마인드 수정. 리마인드(API-14)와 행사 시각이 담긴 참석현황(API-08·10)을 동시에 불러옵니다.
export const useExistingReminder = (target: ReminderTarget) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const hostScope = useId();
  const api = getReminderTargetApi(target, hostScope);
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
    queryFn: api.getReminder,
    retry: false,
    retryOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const rsvpsQuery = useQuery({ queryKey: api.rsvpsQueryKey, queryFn: api.getRsvps });

  // 참석현황을 다시 불러와도 소용없는 실패면 4-2와 같이 안내 후 이동합니다. (라이트 호스트는 저장된 코드 삭제)
  useRsvpsRedirect(rsvpsQuery.error, api.viewer, api.viewer === 'host' ? clearHostCode : undefined);

  // 수정할 수 없게 되면(행사 시작, 409) 4-2로 돌아가 바뀐 상태를 다시 그립니다.
  const leave = () => {
    router.replace(backHref);
    router.refresh();
  };
  useLeaveWhenEventStarts(rsvpsQuery.data?.eventAt, backHref);
  useEffect(() => {
    if (!hasReminderConflict(reminderQuery.error)) return;
    router.replace(backHref);
    router.refresh();
  }, [reminderQuery.error, backHref, router]);

  const mutation = useMutation({
    mutationKey: [...api.reminderQueryKey, 'save'],
    mutationFn: api.saveReminder,
    retry: false,
    onSuccess: (reminder) => {
      queryClient.setQueryData(api.reminderQueryKey, reminder);
      // 4-2의 reminderStatus가 바뀌므로 참석현황을 다시 불러오게 합니다.
      void queryClient.invalidateQueries({ queryKey: api.rsvpsQueryKey });
      if (active.current) leave();
    },
    onError: (error) => {
      if (!hasReminderConflict(error)) return;
      void queryClient.invalidateQueries({ queryKey: api.reminderQueryKey, refetchType: 'none' });
      void queryClient.invalidateQueries({ queryKey: api.rsvpsQueryKey });
      if (active.current) leave();
    },
  });

  const isLoadError =
    reminderQuery.isError ||
    (rsvpsQuery.isError && hasRetryableRsvpsError(rsvpsQuery.error, api.viewer));

  // 실패한 요청만 다시 보냅니다. (라이트 호스트 참석현황은 실패가 관리 코드 시도 횟수에 들어갑니다)
  const retry = () => {
    if (reminderQuery.isError) void reminderQuery.refetch();
    if (rsvpsQuery.isError) void rsvpsQuery.refetch();
  };

  return {
    eventAt: rsvpsQuery.data?.eventAt,
    reminder: reminderQuery.data,
    isFetching: reminderQuery.isFetching || rsvpsQuery.isFetching,
    isLoadError,
    retry,
    handleBack: () => router.replace(backHref),
    handleSave: mutation.mutateAsync,
  };
};
