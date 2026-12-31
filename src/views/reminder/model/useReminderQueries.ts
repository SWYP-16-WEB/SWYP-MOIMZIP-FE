'use client';

import { useQuery } from '@tanstack/react-query';

import type { ReminderTargetApi } from './reminderTarget';

// 관리 코드 요청은 자동으로 다시 보내지 않고, 화면을 떠나면 캐시를 지웁니다. 회원은 공통 설정을 씁니다.
const HOST_QUERY_OPTIONS = {
  gcTime: 0,
  retry: false,
  retryOnMount: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
} as const;

// 리마인드 응답에 행사 시각이 없어 참석현황(API-08·10)이나 상세(API-09)를 함께 조회해 예약 가능 기간을 확인합니다.
export const useReminderQueries = (api: ReminderTargetApi) => {
  const options = api.viewer === 'host' ? HOST_QUERY_OPTIONS : {};
  const reminderQuery = useQuery({ ...api.reminderQuery, ...options });
  const eventQuery = useQuery({ ...api.eventQuery, ...options });
  return { reminderQuery, eventQuery };
};
