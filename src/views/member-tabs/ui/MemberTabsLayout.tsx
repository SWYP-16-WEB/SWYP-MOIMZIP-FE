'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

import { HomeLogo } from '@/features/auth';
import { MEMBER_NAV_ITEMS } from '@/shared/config/navigation';
import { ROUTES } from '@/shared/config/routes';
import { Footer, FooterNav, Header, HeaderMyPageButton } from '@/shared/ui';

interface MemberTabsLayoutProps {
  children: ReactNode;
}

// 회원 탭 화면(5-1 홈, 5-2 내 모임)의 공통 틀입니다.
export const MemberTabsLayout = ({ children }: MemberTabsLayoutProps) => {
  const router = useRouter();

  return (
    <>
      <Header
        center={<HomeLogo />}
        right={<HeaderMyPageButton onClick={() => router.push(ROUTES.myPage)} />}
      />
      {children}
      <Footer fixed>
        <FooterNav items={MEMBER_NAV_ITEMS} aria-label='회원 메뉴' />
      </Footer>
    </>
  );
};
