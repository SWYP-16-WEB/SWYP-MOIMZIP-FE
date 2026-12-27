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
      {/* 탭바 양옆 빈 곳을 눌러도 아래 목록이 눌리도록, 하단 영역은 터치를 통과시키고 탭바만 받습니다. */}
      <Footer fixed className='pointer-events-none'>
        <FooterNav
          items={MEMBER_NAV_ITEMS}
          aria-label='회원 메뉴'
          className='pointer-events-auto'
        />
      </Footer>
    </>
  );
};
