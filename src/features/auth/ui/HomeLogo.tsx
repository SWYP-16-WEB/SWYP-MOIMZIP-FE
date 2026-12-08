'use client';

import { useRouter } from 'next/navigation';

import { getHomePath, useAuth } from '@/entities/user';
import { HeaderLogo } from '@/shared/ui';

interface HomeLogoProps {
  // 프로필 수정 중처럼 화면 이동을 막아야 할 때 전달합니다.
  disabled?: boolean;
}

// 헤더 로고. 누르면 권한별 홈(회원 5-1, 비회원 1-1)으로 이동합니다. 모든 화면에서 같은 동작입니다.
export const HomeLogo = ({ disabled = false }: HomeLogoProps) => {
  const router = useRouter();
  const { status } = useAuth();

  // 로그인 여부를 확인하기 전에는 목적지를 몰라 버튼 대신 로고 그림만 보여 줍니다. (비활성 버튼으로 읽히지 않도록)
  if (status === 'loading') return <HeaderLogo />;

  // 확인에 실패(error)하면 비회원 홈(1-1)으로 보냅니다. 회원이면 1-1에서 다시 로그인 여부를 확인해 5-1로 갑니다.
  return <HeaderLogo onClick={() => router.push(getHomePath(status))} disabled={disabled} />;
};
