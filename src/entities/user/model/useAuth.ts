import { useQuery } from '@tanstack/react-query';

import { getMe, meQueryKey } from '../api/getMe';
import type { AuthState } from './types';

// 화면은 로그인 여부를 이 훅으로만 판단합니다.
// 세션 쿠키는 HttpOnly라 프론트에서 읽을 수 없으므로, 서버 응답(API-12)을 받기 전에는 loading입니다.
export const useAuth = (): AuthState => {
  const { data, isPending, isError } = useQuery({
    queryKey: meQueryKey,
    queryFn: getMe,
    // 401은 실패가 아니라 비회원이므로 재시도하지 않습니다.
    retry: false,
    // 로그인 상태는 로그인·로그아웃 시점에만 바뀌므로 그때 캐시를 직접 갱신합니다.
    staleTime: Infinity,
  });

  if (isPending) {
    return { status: 'loading', user: null };
  }

  // getMe는 401을 null(비회원)로 바꾸므로, 여기까지 온 실패는 로그인 여부를 모르는 상태입니다.
  if (isError) {
    return { status: 'error', user: null };
  }

  return data ? { status: 'member', user: data } : { status: 'guest', user: null };
};
