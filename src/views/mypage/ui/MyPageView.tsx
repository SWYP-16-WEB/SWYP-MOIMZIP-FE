'use client';

import { useRouter } from 'next/navigation';

import { useAuth } from '@/entities/user';
import { HomeLogo } from '@/features/auth';
import { ROUTES } from '@/shared/config/routes';
import {
  ButtonBase,
  Footer,
  FooterButton,
  Header,
  HeaderBackButton,
  InfoField,
  PageTitle,
} from '@/shared/ui';

import { ProfileContent } from './ProfileContent';

// 값이 없는(null) 항목에 보여주는 문구
const EMPTY_VALUE = '-';

// 5-3-1 프로필 조회. 회원 전용 layout(MemberGuard)이 회원일 때만 그리므로 user가 있습니다.
export const MyPageView = () => {
  const router = useRouter();
  const { user } = useAuth();

  if (!user) return null;

  return (
    <>
      <Header left={<HeaderBackButton onClick={() => router.back()} />} center={<HomeLogo />} />
      <main className='flex flex-1 flex-col'>
        <PageTitle className='mt-[2rem]'>{`${user.nickname}님의 프로필`}</PageTitle>
        <ProfileContent>
          <InfoField label='이름' value={user.nickname} />
          <InfoField label='이메일' value={user.email ?? EMPTY_VALUE} />
          <InfoField label='정산정보' value={user.settlementInfo ?? EMPTY_VALUE} />
        </ProfileContent>
        <Footer className='mt-auto gap-[2.4rem] pt-[2.4rem]'>
          {/* 로그아웃(API-21)·탈퇴(API-16)는 확인 팝업(Popup)이 머지되면 연결합니다. 그 전까지 비활성입니다. */}
          <div className='flex items-center gap-[0.8rem] caption-rg-12 text-text-white'>
            <ButtonBase disabled>로그아웃</ButtonBase>
            <span aria-hidden='true'>|</span>
            <ButtonBase disabled>회원탈퇴</ButtonBase>
          </div>
          <FooterButton onClick={() => router.push(ROUTES.myPageEdit)}>수정하기</FooterButton>
        </Footer>
      </main>
    </>
  );
};
