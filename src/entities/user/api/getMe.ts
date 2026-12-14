import { queryOptions } from '@tanstack/react-query';

import { isSessionError } from '@/shared/api/apiError';
import { axiosInstance } from '@/shared/api/axiosInstance';

import type { User } from '../model/types';

export const meQueryKey = ['users', 'me'] as const;

// API-12 내 정보 조회 (GET /api/v1/users/me). 로그인하지 않았으면 null을 반환합니다.
// 401(UNAUTHENTICATED·USER_NOT_FOUND)은 실패가 아니라 비회원입니다.
// 네트워크 오류·5xx 등 그 외 실패는 비회원으로 단정하지 않고 그대로 던집니다. (useAuth의 error 상태)
export const getMe = async (): Promise<User | null> => {
  try {
    const { data } = await axiosInstance.get<User>('/v1/users/me');
    return data;
  } catch (error) {
    if (isSessionError(error)) return null;
    throw error;
  }
};

export const meQueryOptions = () =>
  queryOptions({
    queryKey: meQueryKey,
    queryFn: getMe,
    // 로그인 상태는 로그인·로그아웃 시점에만 바뀌므로 그때 캐시를 직접 갱신합니다.
    staleTime: Infinity,
  });
