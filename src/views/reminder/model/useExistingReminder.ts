'use client';

import { useRouter } from 'next/navigation';
import { useId, useMemo, useState } from 'react';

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
  // 이번에 들어와 리마인드 조회에 한 번이라도 성공했는지입니다. 캐시에 남은 값이나 조회 실패는 성공으로 보지 않습니다.
  const [hasLoaded, setHasLoaded] = useState(false);
  if (!hasLoaded && reminderQuery.isSuccess && !reminderQuery.isFetching) setHasLoaded(true);
  const loadErrors = [reminderQuery.error, eventQuery.error];
  const { isBlocked } = useReminderExit(api, {
    loadErrors,
    saveError: saving.error,
    // 리마인드 조회가 끝나기 전에 마감 이동이 먼저 일어나면 409 안내 토스트가 빠지므로, 조회에 성공한 뒤부터 마감을 확인합니다.
    // 한 번 성공한 뒤에는 재조회 중에도 계속 확인합니다.
    eventAt: hasLoaded ? eventQuery.data?.eventAt : undefined,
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
