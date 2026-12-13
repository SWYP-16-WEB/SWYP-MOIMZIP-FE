'use client';

import { useMutation, useMutationState, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import {
  type ChecklistItem,
  checklistQueryKey,
  generateEventChecklist,
  getEventChecklist,
} from '@/entities/event';
import { useToast } from '@/shared/ui';

import { getChecklistErrorCode, getChecklistNotice } from './checklistErrors';
import { ChecklistLoadError } from './checklistLoadError';
import { useChecklistLoad } from './useChecklistLoad';
import { useEventChecklistActions } from './useEventChecklistActions';

// 목업의 생성 이력은 Query GC 뒤에도 유지합니다. 성공한 빈 목록도 최종 결과입니다.
const initializedEvents = new Set<string>();

export const useEventChecklist = (eventId: string) => {
  const queryClient = useQueryClient();
  const queryKey = checklistQueryKey(eventId);
  const mutationKey = [...queryKey, 'generate'];
  const query = useChecklistLoad({
    queryKey,
    queryFn: async () => (await getEventChecklist(eventId)).items,
  });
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
    onMutate: (id) => ({ items: queryClient.getQueryData<ChecklistItem[]>(checklistQueryKey(id)) }),
    onSuccess: async (response, id, previous) => {
      initializedEvents.add(id);
      const key = checklistQueryKey(id);
      await queryClient.cancelQueries({ queryKey: key, exact: true });
      // 생성 대기 중 직접 추가·삭제한 목록은 늦은 생성 응답으로 덮어쓰지 않습니다.
      queryClient.setQueryData<ChecklistItem[]>(key, (current) =>
        current === previous?.items ? response.items : (current ?? response.items),
      );
    },
  });
  const needsGeneration = query.data?.length === 0 && !initializedEvents.has(eventId);
  const { mutate } = generation;
  useEffect(() => {
    if (query.data && query.data.length > 0) initializedEvents.add(eventId);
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
    Boolean(generationError) &&
    failures < 2 &&
    getChecklistErrorCode(generationError) !== 'EVENT_ENDED';
  const handleRetry = () => {
    if (query.isError) query.handleRetry();
    else if (canGenerate && !queryClient.isMutating({ mutationKey, exact: true })) mutate(eventId);
  };
  const actions = useEventChecklistActions(eventId);

  return {
    ...actions,
    items: query.data ?? [],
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
