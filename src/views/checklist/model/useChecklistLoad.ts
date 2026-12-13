'use client';

import { hashKey, type QueryKey, useQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { useToast } from '@/shared/ui';

import { getChecklistErrorCode, getChecklistNotice } from './checklistErrors';
import { ChecklistLoadError } from './checklistLoadError';

// 생성 요청은 자동 재시도·포커스·재마운트로 반복하지 않습니다.
export const useChecklistLoad = <T>({
  queryKey,
  queryFn,
}: {
  queryKey: QueryKey;
  queryFn: () => Promise<T>;
}) => {
  const queryHash = hashKey(queryKey);
  const previousFailure = useRef({ queryHash, count: 0 });
  const retrying = useRef(false);
  const { showToast } = useToast();
  const query = useQuery({
    queryKey,
    queryFn: async () => {
      try {
        return await queryFn();
      } catch (error) {
        throw new ChecklistLoadError(
          error,
          previousFailure.current.queryHash === queryHash ? previousFailure.current.count : 0,
        );
      }
    },
    retry: false,
    retryOnMount: false,
    staleTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const code = getChecklistErrorCode(query.error);
  const notice = getChecklistNotice(query.error);
  const generationFailures =
    query.error instanceof ChecklistLoadError ? query.error.generationFailures : 0;

  useEffect(() => {
    if (notice) showToast(notice);
  }, [notice, query.errorUpdatedAt, showToast]);

  const canRetry = code !== 'EVENT_ENDED' && generationFailures < 2;
  const handleRetry = () => {
    if (!canRetry || query.isFetching || retrying.current) return;
    retrying.current = true;
    previousFailure.current = { queryHash, count: generationFailures };
    void query.refetch().finally(() => {
      retrying.current = false;
    });
  };

  return {
    data: query.data,
    isLoading: query.isPending || query.isFetching,
    isError: query.isError,
    handleRetry,
    canRetry,
    errorMessage:
      generationFailures >= 2
        ? '현재 AI 추천을 불러올 수 없어요. 준비물을 직접 추가하거나 그대로 진행해 주세요.'
        : (notice ?? '준비물 추천을 불러오지 못했어요. 다시 시도해 주세요.'),
  };
};
