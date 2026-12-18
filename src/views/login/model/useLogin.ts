'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import { clearLoginEntryPoint, useAuth } from '@/entities/user';
import { startKakaoLogin } from '@/features/auth';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

export const useLogin = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useAuth();
  const { showToast } = useToast();
  const hasLoginError = searchParams.has('error');

  // 이미 로그인한 회원은 로그인 화면을 거치지 않고 회원 홈으로 보냅니다.
  useEffect(() => {
    if (status === 'member') router.replace(ROUTES.memberHome);
  }, [status, router]);

  // 카카오 인증 취소·실패 시 /login?error=...로 돌아옵니다. 새로고침해도 다시 뜨지 않게 쿼리를 지웁니다.
  useEffect(() => {
    if (!hasLoginError) return;
    showToast('로그인에 실패했어요.\n다시 시도해 주세요.');
    router.replace(ROUTES.login);
  }, [hasLoginError, router, showToast]);

  return {
    // 로그인 여부 확인 전(loading)과 회원(이동 중)에는 로그인 버튼을 누르지 않도록 화면을 그리지 않습니다.
    isHidden: status === 'loading' || status === 'member',
    // 로그인하지 않고 돌아가면 진입 위치를 지워, 나중에 다른 경로로 로그인할 때 남은 값으로 이동하지 않게 합니다.
    handleBack: () => {
      clearLoginEntryPoint();
      router.back();
    },
    handleLogin: startKakaoLogin,
  };
};
