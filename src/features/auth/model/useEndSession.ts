'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useSetAtom } from 'jotai';
import { useRouter } from 'next/navigation';

import { meQueryKey } from '@/entities/user';
import { ROUTES } from '@/shared/config/routes';

import { signedOutAtom } from './signedOut';

// 로그아웃(API-21)·탈퇴(API-16) 성공 뒤 바로 비회원으로 바꾸고 1-1로 이동합니다.
export const useEndSession = () => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const setSignedOut = useSetAtom(signedOutAtom);

  return () => {
    setSignedOut(true);
    // 이전 회원의 데이터가 다른 화면에 남지 않도록 캐시를 모두 비운 뒤 me를 비회원(null)으로 둡니다.
    queryClient.clear();
    queryClient.setQueryData(meQueryKey, null);
    router.replace(ROUTES.landing);
  };
};
