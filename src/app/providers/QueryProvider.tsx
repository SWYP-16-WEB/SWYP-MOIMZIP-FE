'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import type { ReactNode } from 'react';
import { useEffect } from 'react';

import { meQueryKey } from '@/entities/user';
import { getQueryClient, setSessionExpiredListener } from '@/shared/config/queryClient';

interface QueryProviderProps {
  children: ReactNode;
}

export const QueryProvider = ({ children }: QueryProviderProps) => {
  const queryClient = getQueryClient();

  // 다른 API에서 세션 만료(401 UNAUTHENTICATED·USER_NOT_FOUND)를 받으면 비회원으로 바꿉니다.
  // 회원 전용 화면은 MemberGuard가 비회원을 로그인 화면으로 보냅니다. (일괄로 로그인 화면에 보내지 않음)
  useEffect(() => {
    setSessionExpiredListener((client) => client.setQueryData(meQueryKey, null));
    return () => setSessionExpiredListener(null);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === 'development' ? <ReactQueryDevtools initialIsOpen={false} /> : null}
    </QueryClientProvider>
  );
};
