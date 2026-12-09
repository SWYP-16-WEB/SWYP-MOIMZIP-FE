'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { getMe, meQueryKey } from '@/entities/user';
import {
  clearCreateEventLoginEntry,
  getCreateEventLoginReturnPath,
  useCreateEventDraft,
} from '@/features/create-event';

// 외부 인증 처리는 로그인 작업에서 연결합니다. 3-3 진입 정보는 회원 확인 후에만 소비합니다.
export const LoginCallbackView = () => {
  // 로그인 전의 비회원 캐시가 남아 있어도 콜백에서는 세션을 다시 확인합니다.
  const {
    data: user,
    isSuccess,
    isFetching,
  } = useQuery({
    queryKey: meQueryKey,
    queryFn: getMe,
    retry: false,
    refetchOnMount: 'always',
  });
  const { isRestored, storageAvailable } = useCreateEventDraft();
  const router = useRouter();

  useEffect(() => {
    if (!isSuccess || isFetching || !user || !isRestored || !storageAvailable) return;
    const path = getCreateEventLoginReturnPath();
    if (!path) return;
    clearCreateEventLoginEntry();
    router.replace(path);
  }, [isFetching, isRestored, isSuccess, router, storageAvailable, user]);

  return (
    <main className='flex flex-1 items-center justify-center'>
      <h1 className='head-b-28'>1-5 로그인 콜백</h1>
    </main>
  );
};
