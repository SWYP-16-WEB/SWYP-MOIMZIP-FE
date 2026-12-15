import { useQuery } from '@tanstack/react-query';

import { meQueryOptions } from '../api/getMe';
import type { AuthState } from './types';

// 화면은 로그인 여부를 이 훅으로만 판단합니다.
// 세션 쿠키는 HttpOnly라 프론트에서 읽을 수 없으므로, 서버 응답(API-12)을 받기 전에는 loading입니다.
export const useAuth = (): AuthState => {
  // 비회원(401)은 getMe가 null로 바꾸므로, 실패는 네트워크 오류·5xx뿐입니다. (재시도 1번은 queryClient 기본값)
  const { data, isPending, isError } = useQuery(meQueryOptions());

  if (isPending) {
    return { status: 'loading', user: null };
  }

  // getMe는 401을 null(비회원)로 바꾸므로, 여기까지 온 실패는 로그인 여부를 모르는 상태입니다.
  if (isError) {
    return { status: 'error', user: null };
  }

  return data ? { status: 'member', user: data } : { status: 'guest', user: null };
};
