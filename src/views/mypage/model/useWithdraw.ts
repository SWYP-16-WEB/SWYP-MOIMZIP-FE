'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { meQueryKey, withdrawMe } from '@/entities/user';
import { ApiError } from '@/shared/api/apiError';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

interface UseWithdrawOptions {
  // 세션이 끝나 로그인 화면으로 넘어갈 때 팝업을 닫습니다. 다른 실패는 다시 시도할 수 있게 팝업을 그대로 둡니다.
  onSessionExpired: () => void;
}

export const useWithdraw = ({ onSessionExpired }: UseWithdrawOptions) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const { mutate, isPending } = useMutation({
    mutationFn: withdrawMe,
    // 탈퇴하면 세션이 지워지므로 새로고침하며 1-1로 이동해 남은 회원 데이터 캐시를 모두 비웁니다.
    onSuccess: () => window.location.replace(ROUTES.landing),
    onError: (error) => {
      const code = error instanceof ApiError ? error.code : null;
      // 회원 행이 남아 있으므로 탈퇴 완료로 넘어가지 않고 다시 시도하게 합니다. 다시 보내면 남은 단계가 이어집니다.
      if (code === 'WITHDRAWAL_FAILED') {
        showToast('탈퇴를 완료하지 못했어요. 다시 시도해주세요.');
        return;
      }
      // 세션이 끝났거나 이미 탈퇴한 회원이면 me 캐시를 비워 회원 가드가 로그인 화면으로 보내게 합니다.
      if (code === 'UNAUTHENTICATED' || code === 'USER_NOT_FOUND') {
        onSessionExpired();
        queryClient.setQueryData(meQueryKey, null);
        return;
      }
      showToast('탈퇴하지 못했어요. 잠시 후 다시 시도해주세요.');
    },
  });

  return { withdraw: () => mutate(), isPending };
};
