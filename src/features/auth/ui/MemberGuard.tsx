'use client';

import { useAtomValue } from 'jotai';
import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';

import { clearLoginEntryPoint, useAuth } from '@/entities/user';
import { ROUTES } from '@/shared/config/routes';

import { signedOutAtom } from '../model/signedOut';

interface MemberGuardProps {
  children: ReactNode;
}

// 회원 전용 화면을 감쌉니다. 비회원은 로그인 화면(로그아웃·탈퇴 직후에는 1-1)으로 보내고, 확인 전(loading)·확인 실패(error)에는 화면을 그리지 않습니다.
// error는 비회원이 아니므로 로그인 화면으로 보내지 않습니다. (회원이 네트워크 오류로 로그아웃된 것처럼 보이지 않도록)
// 접근 제어의 최종 판단은 서버(401·403)가 하며, 이 가드는 화면 노출을 막는 역할입니다.
export const MemberGuard = ({ children }: MemberGuardProps) => {
  const { status } = useAuth();
  const router = useRouter();
  const signedOut = useAtomValue(signedOutAtom);

  useEffect(() => {
    if (status !== 'guest') {
      return;
    }

    // 가드를 거친 로그인은 기능명세서의 진입 위치(1-1·4-2·3-3)가 아니므로, 남아 있던 값을 지워 콜백이 5-1로 보내게 합니다.
    clearLoginEntryPoint();
    router.replace(signedOut ? ROUTES.landing : ROUTES.login);
  }, [status, router, signedOut]);

  return status === 'member' ? children : null;
};
