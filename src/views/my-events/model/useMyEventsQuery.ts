'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { type EventSummary, myEventsInfiniteQueryOptions } from '@/entities/event';
import { isSessionError } from '@/shared/api/apiError';

// 페이지 번호 방식이라 페이지 사이에 이벤트가 생기거나 지워지면 경계가 밀려 같은 이벤트가 다시 올 수 있습니다. 먼저 받은 것을 남깁니다.
const getUniqueEvents = (events: EventSummary[]) => {
  const seenIds = new Set<number>();
  return events.filter(({ eventId }) =>
    seenIds.has(eventId) ? false : Boolean(seenIds.add(eventId)),
  );
};

// 5-2 내 모임 목록(API-09). status 없이 불러 행사일 최신순(서버 정렬)으로 보여 주고,
// 목록 끝(loadMoreRef)이 보이면 hasNext 기준으로 다음 페이지를 불러옵니다.
export const useMyEventsQuery = () => {
  const query = useInfiniteQuery(myEventsInfiniteQueryOptions());
  const { data, error, hasNextPage, isFetching, isFetchNextPageError, fetchNextPage } = query;
  const loadMoreRef = useRef<HTMLLIElement>(null);

  // 다른 요청(전체 다시 불러오기 포함)이 진행 중이면 기다립니다. fetchNextPage가 진행 중인 refetch를 취소하지 않게 합니다.
  // 다음 페이지 요청이 실패하면 자동으로 다시 부르지 않고 [다시 불러오기]를 기다립니다.
  const canAutoLoad = hasNextPage && !isFetching && !isFetchNextPageError;

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !canAutoLoad) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void fetchNextPage();
      },
      { rootMargin: '0px 0px 200px 0px' },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [canAutoLoad, fetchNextPage]);

  // 세션 만료(401)는 MemberGuard가 로그인 화면으로 보내므로 다시 불러오기를 띄우지 않습니다.
  const isRetryable = !isSessionError(error);

  return {
    events: getUniqueEvents(data?.pages.flatMap((page) => page.items) ?? []),
    isLoaded: data !== undefined,
    isInitialError: data === undefined && query.isError && isRetryable,
    isNextPageError: isFetchNextPageError && isRetryable,
    hasNextPage,
    isFetching,
    refetch: query.refetch,
    fetchNextPage,
    loadMoreRef,
  };
};
