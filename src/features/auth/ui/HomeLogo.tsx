'use client';

import type { MouseEvent } from 'react';

import { getHomePath, useAuth } from '@/entities/user';
import { HeaderLogo } from '@/shared/ui';

interface HomeLogoProps {
  disabled?: boolean;
}
export const HomeLogo = ({ disabled = false }: HomeLogoProps) => {
  const { status } = useAuth();

  if (status === 'loading' || status === 'error') return <HeaderLogo />;

  const homePath = getHomePath(status);

  // 이미 홈이면 이동 대신 맨 위로 올립니다. 스크롤은 문서가 아니라 공통 레이아웃의 스크롤 영역에서 일어나 Next가 처리하지 않습니다.
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (window.location.pathname !== homePath) return;
    event.preventDefault();
    document.querySelector('[data-app-scroll]')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return <HeaderLogo href={homePath} disabled={disabled} onClick={handleClick} />;
};
