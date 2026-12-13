'use client';

import { useMutation } from '@tanstack/react-query';

import { logout } from '@/entities/user';
import { ApiError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

// 로그아웃 뒤에는 새로고침하며 1-1로 이동합니다.
// 다른 화면이 캐시해 둔 회원 데이터까지 한 번에 비우고, 회원 전용 가드가 로그인 화면으로 먼저 보내지 않게 하기 위해서입니다.
const leaveToLanding = () => window.location.replace(ROUTES.landing);

export const useLogout = () => {
  const { showToast } = useToast();
  const { mutate, isPending } = useMutation({
    mutationFn: logout,
    onSuccess: leaveToLanding,
    onError: (error) => {
      // 이미 세션이 끝난 경우의 401도 로그아웃된 것으로 봅니다. (server-integration.md 미정 사항: API-21 로그아웃 미로그인 응답)
      if (error instanceof ApiError && error.status === 401) {
        leaveToLanding();
        return;
      }
      showToast('로그아웃하지 못했어요. 잠시 후 다시 시도해주세요.');
    },
  });

  return { logout: () => mutate(), isPending };
};
