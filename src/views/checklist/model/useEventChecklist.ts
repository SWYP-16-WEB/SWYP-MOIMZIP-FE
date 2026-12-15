'use client';

import { useMutation, useMutationState, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { checklistQueryKey, generateEventChecklist, getEventChecklist } from '@/entities/event';
import { useToast } from '@/shared/ui';

import {
  getChecklistErrorCode,
  getChecklistNotice,
  hasChecklistAccessError,
} from './checklistErrors';
import { ChecklistLoadError } from './checklistLoadError';
import { useChecklistLoad } from './useChecklistLoad';
import { useEventChecklistActions } from './useEventChecklistActions';

// 성공한 빈 생성 응답도 query 캐시가 유지되는 동안 최종 결과로 취급합니다.
const initializedQueries = new WeakSet<object>();

export const useEventChecklist = (eventId: string) => {
  const queryClient = useQueryClient();
  const { mergeItems, getRevision, ...actions } = useEventChecklistActions(eventId);
  const queryKey = checklistQueryKey(eventId);
  const mutationKey = [...queryKey, 'generate'];
  const query = useChecklistLoad({
    queryKey,
    queryFn: async ({ signal }) => (await getEventChecklist(eventId, signal)).items,
  });
  const checklistQuery = queryClient.getQueryCache().find({ queryKey, exact: true })!;
  // 재마운트 시에도 이전 생성 오류·실패 횟수를 유지하고 자동 생성을 반복하지 않습니다.
  const attempts = useMutationState({
    filters: { mutationKey, exact: true },
    select: (mutation) => ({ status: mutation.state.status, error: mutation.state.error }),
  });
  const latest = attempts.at(-1);
  const previousError = attempts.findLast((attempt) => attempt.status === 'error')?.error;
  const failures =
    previousError instanceof ChecklistLoadError ? previousError.generationFailures : 0;
  const generation = useMutation({
    mutationKey,
    retry: false,
    mutationFn: async (id: string) => {
      try {
        return await generateEventChecklist(id);
      } catch (error) {
        throw new ChecklistLoadError(error, failures);
      }
    },
    onMutate: (id) => ({
      query: queryClient.getQueryCache().find({ queryKey: checklistQueryKey(id), exact: true }),
      revision: getRevision(),
      mergeItems,
    }),
    onSuccess: async (response, id, previous) => {
      const key = checklistQueryKey(id);
      const currentQuery = queryClient.getQueryCache().find({ queryKey: key, exact: true });
      // 로그아웃 등으로 비워진 캐시를 늦게 도착한 응답으로 복구하지 않습니다.
      if (!currentQuery || currentQuery !== previous?.query) return;
      await queryClient.cancelQueries({ queryKey: key, exact: true });
      if (queryClient.getQueryCache().find({ queryKey: key, exact: true }) !== currentQuery) return;
      initializedQueries.add(currentQuery);
      // 기존 조회 갱신과 같은 병합 규칙으로 대기 중 수정·삭제·체크를 보존합니다.
      previous.mergeItems(response.items, previous.revision);
    },
  });
  const needsGeneration = query.data?.length === 0 && !initializedQueries.has(checklistQuery);
  const { mutate } = generation;
  useEffect(() => {
    if (query.data && query.data.length > 0) initializedQueries.add(checklistQuery);
    // mutate는 즉시 pending으로 전환하므로 Strict Mode·동시 마운트도 한 번만 실행합니다.
    if (
      needsGeneration &&
      !query.isLoading &&
      !query.isError &&
      !latest &&
      !queryClient.isMutating({
        mutationKey: [...checklistQueryKey(eventId), 'generate'],
        exact: true,
      })
    )
      mutate(eventId);
  }, [
    eventId,
    checklistQuery,
    query.data,
    query.isLoading,
    query.isError,
    needsGeneration,
    latest,
    queryClient,
    mutate,
  ]);

  const generationError = needsGeneration && latest?.status === 'error' ? latest.error : null;
  const notice = getChecklistNotice(generationError);
  const { showToast } = useToast();
  useEffect(() => {
    if (notice) showToast(notice);
  }, [notice, generationError, showToast]);
  const canGenerate =
    Boolean(generationError) && failures < 2 && !hasChecklistAccessError(generationError);
  const handleRetry = () => {
    if (query.isError) query.handleRetry();
    else if (canGenerate && !queryClient.isMutating({ mutationKey, exact: true })) mutate(eventId);
  };

  return {
    ...actions,
    items: query.data ?? [],
    isReadOnly:
      actions.isReadOnly ||
      getChecklistErrorCode(query.error) === 'EVENT_ENDED' ||
      getChecklistErrorCode(generationError) === 'EVENT_ENDED',
    isUnavailable: hasChecklistAccessError(query.error) || hasChecklistAccessError(generationError),
    isLoading: query.isLoading || (needsGeneration && (!latest || latest.status === 'pending')),
    isError: query.isError || Boolean(generationError),
    canRetry: query.isError ? query.canRetry : canGenerate,
    handleRetry,
    errorMessage: generationError
      ? failures >= 2
        ? '현재 AI 추천을 불러올 수 없어요. 준비물을 직접 추가하거나 그대로 진행해 주세요.'
        : (notice ?? '')
      : query.errorMessage,
  };
};
