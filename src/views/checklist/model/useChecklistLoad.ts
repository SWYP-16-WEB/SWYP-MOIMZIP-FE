'use client';

import { type QueryFunctionContext, type QueryKey, useQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { useToast } from '@/shared/ui';

import { getChecklistNotice, hasChecklistAccessError } from './checklistErrors';

// 조회만 수행합니다. 빈 목록에 대한 생성 여부는 호출부에서 결정합니다.
export const useChecklistLoad = <T>({
  queryKey,
  queryFn,
}: {
  queryKey: QueryKey;
  queryFn: (context: QueryFunctionContext) => Promise<T>;
}) => {
  const retrying = useRef(false);
  const { showToast } = useToast();
  const query = useQuery({
    queryKey,
    queryFn,
    retry: false,
    retryOnMount: false,
    staleTime: Infinity,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const notice = getChecklistNotice(query.error);

  useEffect(() => {
    if (notice) showToast(notice);
  }, [notice, query.errorUpdatedAt, showToast]);

  const canRetry = !hasChecklistAccessError(query.error);
  const handleRetry = () => {
    if (!canRetry || query.isFetching || retrying.current) return;
    retrying.current = true;
    void query.refetch().finally(() => {
      retrying.current = false;
    });
  };

  return {
    data: query.data,
    error: query.error,
    isLoading: query.isPending || query.isFetching,
    isError: query.isError,
    handleRetry,
    canRetry,
    errorMessage: notice ?? '',
  };
};
