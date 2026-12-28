'use client';

import { useRouter } from 'next/navigation';
import { useId, useMemo } from 'react';

import { hasRetryableRsvpsError } from '@/entities/response';

import { hasReminderConflict } from './reminderErrors';
import { getReminderTargetApi, type ReminderTarget } from './reminderTarget';
import { useReminderExit } from './useReminderExit';
import { useReminderQueries } from './useReminderQueries';
import { useSaveReminder } from './useSaveReminder';

// 2-3 기존 리마인드: 조회(useReminderQueries)·저장(useSaveReminder)·이탈 판단(useReminderExit)을 묶습니다.
export const useExistingReminder = (target: ReminderTarget) => {
  const router = useRouter();
  const hostScope = useId();
  const api = useMemo(() => getReminderTargetApi(target, hostScope), [target, hostScope]);
  const { reminderQuery, eventQuery } = useReminderQueries(api);
  const saving = useSaveReminder(api);
  const loadErrors = [reminderQuery.error, eventQuery.error];
  const { isBlocked } = useReminderExit(api, {
    loadErrors,
    saveError: saving.error,
    // 리마인드 조회가 끝나기 전에 마감 이동이 먼저 일어나면 409 안내 토스트가 빠지므로, 조회에 성공한 뒤부터 마감을 확인합니다.
    // 캐시에 남은 값으로 먼저 이동하지 않도록 재조회 중에도 기다립니다.
    eventAt:
      reminderQuery.data !== undefined && !reminderQuery.isFetching
        ? eventQuery.data?.eventAt
        : undefined,
  });
  const isLoadError =
    !isBlocked &&
    loadErrors.some(
      (error) =>
        error && !hasReminderConflict(error, api.kind) && hasRetryableRsvpsError(error, api.viewer),
    );
  // 실패한 요청만 다시 조회합니다.
  const retry = () => {
    if (isBlocked) return;
    if (reminderQuery.isError && !reminderQuery.isFetching) void reminderQuery.refetch();
    if (eventQuery.isError && !eventQuery.isFetching) void eventQuery.refetch();
  };
  return {
    kind: api.kind,
    entryPoint: api.entryPoint,
    eventAt: eventQuery.data?.eventAt,
    reminder: reminderQuery.data,
    isFetching: reminderQuery.isFetching || eventQuery.isFetching,
    isLoadError,
    isBlocked,
    isSaving: saving.isPending,
    retry,
    handleBack: () => router.replace(api.backHref),
    handleSave: saving.save,
  };
};
