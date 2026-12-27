'use client';

import { useRouter } from 'next/navigation';

import { saveLoginEntryPoint, useAuth } from '@/entities/user';
import { HomeLogo } from '@/features/auth';
import { ROUTES } from '@/shared/config/routes';
import { Header, HeaderBackButton, HeaderMyPageButton } from '@/shared/ui';

interface RsvpDashboardHeaderProps {
  // 뒤로가기 목적지: 회원은 6-1, 라이트 호스트는 1-1 (QA BUG-012)
  backHref: string;
}

// 4-2 헤더: 로고는 권한별 홈, 유저 아이콘은 비회원(라이트 호스트) 1-5 로그인 / 회원 5-3 마이페이지
// 뒤로가기는 들어온 경로와 상관없이 정해진 화면으로 보내, 링크로 바로 들어오거나 2-3에서 돌아온 경우에도 4-2 ↔ 2-3 사이를 맴돌지 않게 합니다.
export const RsvpDashboardHeader = ({ backHref }: RsvpDashboardHeaderProps) => {
  const router = useRouter();
  const { status } = useAuth();

  const handleUserClick = () => {
    if (status === 'member') {
      router.push(ROUTES.myPage);
      return;
    }
    saveLoginEntryPoint('dashboard_4_2');
    router.push(ROUTES.login);
  };

  return (
    <Header
      left={<HeaderBackButton onClick={() => router.push(backHref)} />}
      center={<HomeLogo />}
      right={
        <HeaderMyPageButton
          onClick={handleUserClick}
          disabled={status === 'loading' || status === 'error'}
        />
      }
    />
  );
};
