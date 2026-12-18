'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect } from 'react';

import { clearHostCode } from '@/entities/event';
import { getRsvpsRedirect, useRsvpsRedirect } from '@/entities/response';
import { isSessionError } from '@/shared/api/apiError';
import { useToast } from '@/shared/ui';

import { getReminderConflictMessage, hasReminderConflict } from './reminderErrors';
import type { ReminderTargetApi } from './reminderTarget';
import { useLeaveWhenEventStarts } from './useLeaveWhenEventStarts';

interface ReminderExitState {
  loadErrors: unknown[];
  saveError: unknown;
  eventAt: string | undefined;
}

// 2-3을 떠나야 하는 경우를 판단합니다. 권한·관리 코드 오류는 안내 후 이동하고,
// 조회 중 충돌(409)은 안내 토스트 후, 행사 시작은 바로 참석현황을 갱신하며 4-2로 돌아갑니다. 저장 충돌은 useSaveReminder가 처리합니다.
export const useReminderExit = (
  api: ReminderTargetApi,
  { loadErrors, saveError, eventAt }: ReminderExitState,
) => {
  const router = useRouter();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const errors = [...loadErrors, saveError];
  const redirectError = errors.find((error) => getRsvpsRedirect(error, api.viewer));
  useRsvpsRedirect(redirectError, api.viewer, api.viewer === 'host' ? clearHostCode : undefined);
  const canStay = !redirectError && !errors.some(isSessionError);
  const loadConflictMessage = canStay
    ? (loadErrors.map(getReminderConflictMessage).find(Boolean) ?? null)
    : null;

  const { rsvpsQueryKey, backHref } = api;
  const reminderQueryKey = api.reminderQuery.queryKey;
  const refreshAndLeave = useCallback(() => {
    // router.refresh만으로 TanStack Query 캐시가 갱신되지는 않습니다.
    void queryClient.invalidateQueries({ queryKey: rsvpsQueryKey, refetchType: 'none' });
    router.replace(backHref);
  }, [queryClient, rsvpsQueryKey, backHref, router]);
  useLeaveWhenEventStarts(canStay ? eventAt : undefined, refreshAndLeave);
  useEffect(() => {
    if (!loadConflictMessage) return;
    showToast(loadConflictMessage);
    void queryClient.invalidateQueries({ queryKey: reminderQueryKey, refetchType: 'none' });
    refreshAndLeave();
  }, [loadConflictMessage, showToast, queryClient, reminderQueryKey, refreshAndLeave]);

  return {
    isBlocked: !canStay || loadConflictMessage !== null || hasReminderConflict(saveError),
  };
};
