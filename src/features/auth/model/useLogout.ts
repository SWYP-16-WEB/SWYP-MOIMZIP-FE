'use client';

import { useMutation } from '@tanstack/react-query';

import { logout } from '@/entities/user';
import { ApiError } from '@/shared/api/apiError';
import { useToast } from '@/shared/ui';

import { useEndSession } from './useEndSession';

export const useLogout = () => {
  const { showToast } = useToast();
  const endSession = useEndSession();
  const { mutate, isPending } = useMutation({
    mutationFn: logout,
    onSuccess: endSession,
    onError: (error) => {
      // 이미 세션이 끝난 경우의 401도 로그아웃된 것으로 봅니다. (server-integration.md 미정 사항: API-21 로그아웃 미로그인 응답)
      if (error instanceof ApiError && error.status === 401) {
        endSession();
        return;
      }
      showToast('로그아웃하지 못했어요. 잠시 후 다시 시도해주세요.');
    },
  });

  return { logout: () => mutate(), isPending };
};
