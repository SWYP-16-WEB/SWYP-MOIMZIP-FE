import { isApiError } from '@/shared/api/apiError';
import { axiosInstance } from '@/shared/api/axiosInstance';

import type { User } from '../model/types';

export const meQueryKey = ['users', 'me'] as const;

// 로그인하지 않았거나(UNAUTHENTICATED) 탈퇴한 회원의 세션이 남은 경우(USER_NOT_FOUND)는 실패가 아니라 비회원입니다.
const GUEST_ERROR_CODES = ['UNAUTHENTICATED', 'USER_NOT_FOUND'];

// API-12 내 정보 조회 (GET /api/v1/users/me). 로그인하지 않았으면 null을 반환합니다.
// 네트워크 오류·5xx 등 그 외 실패는 비회원으로 단정하지 않고 그대로 던집니다. (useAuth의 error 상태)
export const getMe = async (): Promise<User | null> => {
  try {
    const { data } = await axiosInstance.get<User>('/v1/users/me');
    return data;
  } catch (error) {
    if (isApiError(error) && error.code && GUEST_ERROR_CODES.includes(error.code)) return null;
    throw error;
  }
};
