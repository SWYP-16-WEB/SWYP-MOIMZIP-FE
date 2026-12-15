import { isServer, MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

import { isApiError, isSessionError } from '@/shared/api/apiError';

// 4xx는 다시 보내도 같은 응답이므로 재시도하지 않고, 네트워크 오류·5xx만 1번 재시도합니다.
const MAX_RETRY_COUNT = 1;
const shouldRetry = (failureCount: number, error: unknown) => {
  const isClientError =
    isApiError(error) && error.status !== null && error.status >= 400 && error.status < 500;
  return !isClientError && failureCount < MAX_RETRY_COUNT;
};

/*
 * 어떤 요청이든 세션 만료(401 UNAUTHENTICATED·USER_NOT_FOUND)를 받으면 알립니다.
 * shared는 me 캐시(entities/user)를 모르므로, 비회원으로 바꾸는 처리는 app의 QueryProvider가 등록합니다.
 */
type SessionExpiredListener = (queryClient: QueryClient) => void;
let sessionExpiredListener: SessionExpiredListener | null = null;

export const setSessionExpiredListener = (listener: SessionExpiredListener | null) => {
  sessionExpiredListener = listener;
};

const createQueryClient = () => {
  const handleError = (error: unknown) => {
    if (isSessionError(error)) sessionExpiredListener?.(queryClient);
  };
  const queryClient: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        retry: shouldRetry,
        refetchOnWindowFocus: false,
      },
    },
  });

  return queryClient;
};

let browserQueryClient: QueryClient | undefined;

export const getQueryClient = () => {
  // 서버 렌더링 간 사용자 캐시 공유 방지
  if (isServer) {
    return createQueryClient();
  }

  // 브라우저에서는 재렌더링·Suspense 재시도에도 같은 클라이언트 유지
  browserQueryClient ??= createQueryClient();

  return browserQueryClient;
};
