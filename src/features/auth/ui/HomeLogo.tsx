'use client';

import { getHomePath, useAuth } from '@/entities/user';
import { HeaderLogo } from '@/shared/ui';

interface HomeLogoProps {
  // 프로필 수정 중처럼 화면 이동을 막아야 할 때 전달합니다.
  disabled?: boolean;
}

// 헤더 로고. 누르면 권한별 홈(회원 5-1, 비회원 1-1)으로 가는 링크입니다. 모든 화면에서 같은 동작입니다.
export const HomeLogo = ({ disabled = false }: HomeLogoProps) => {
  const { status } = useAuth();

  // 로그인 여부를 확인하기 전(loading)·확인하지 못했을 때(error)에는 목적지를 몰라 로고 그림만 보여 줍니다.
  // error에서 비회원 홈으로 보내면 회원이 비회원 화면으로 가게 되므로 이동하지 않습니다. (재시도 안내는 화면이 맡음)
  if (status === 'loading' || status === 'error') return <HeaderLogo />;

  return <HeaderLogo href={getHomePath(status)} disabled={disabled} />;
};
