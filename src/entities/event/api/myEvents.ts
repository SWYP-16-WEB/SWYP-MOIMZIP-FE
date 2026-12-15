import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';

import { axiosInstance } from '@/shared/api/axiosInstance';

import type { EventStatus, MyEventsResponse } from '../model/eventSummary';

interface MyEventsParams {
  status?: EventStatus;
  page?: number;
  size?: number;
}

type MyEventsListParams = Omit<MyEventsParams, 'page'>;

export const myEventsQueryKey = (params: MyEventsListParams = {}) =>
  ['events', 'list', params] as const;

// API-09 내 모임 목록 (GET /api/v1/events). 정렬은 서버 기준(status 없으면 행사일 최신순)을 그대로 씁니다.
export const getMyEvents = async (params: MyEventsParams = {}): Promise<MyEventsResponse> => {
  const { data } = await axiosInstance.get<MyEventsResponse>('/v1/events', { params });
  return data;
};

// 한 번만 불러오는 목록 (5-1 홈은 size=3)
export const myEventsQueryOptions = (params: MyEventsListParams = {}) =>
  queryOptions({
    queryKey: myEventsQueryKey(params),
    queryFn: () => getMyEvents(params),
  });

// hasNext로 다음 페이지를 이어 불러오는 목록 (5-2 내 모임). 전체 개수는 응답에 없습니다.
export const myEventsInfiniteQueryOptions = (params: MyEventsListParams = {}) =>
  infiniteQueryOptions({
    queryKey: [...myEventsQueryKey(params), 'infinite'] as const,
    queryFn: ({ pageParam }) => getMyEvents({ ...params, page: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.hasNext ? lastPageParam + 1 : undefined,
  });
