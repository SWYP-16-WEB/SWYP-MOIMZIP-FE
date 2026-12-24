'use client';

import { useRouter } from 'next/navigation';

import { saveLoginEntryPoint, useAuth } from '@/entities/user';
import { HomeLogo } from '@/features/auth';
import { ROUTES } from '@/shared/config/routes';
import { Header, HeaderBackButton, HeaderMyPageButton } from '@/shared/ui';

// 4-2 헤더: 로고는 권한별 홈, 유저 아이콘은 비회원(라이트 호스트) 1-5 로그인 / 회원 5-3 마이페이지
export const RsvpDashboardHeader = () => {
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

  const handleBack = () => {
    router.back();
  };

  return (
    <Header
      left={<HeaderBackButton onClick={handleBack} />}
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
