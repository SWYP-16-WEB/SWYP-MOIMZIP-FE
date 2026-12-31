'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useAuth } from '@/entities/user';
import { HomeLogo, useLogout } from '@/features/auth';
import { ROUTES } from '@/shared/config/routes';
import {
  ButtonBase,
  Footer,
  FooterButton,
  Header,
  HeaderBackButton,
  InfoField,
  PageTitle,
  Popup,
  PopupButton,
} from '@/shared/ui';

import { useWithdraw } from '../model/useWithdraw';
import { ProfileContent } from './ProfileContent';

// 값이 없는(null) 항목에 보여주는 문구
const EMPTY_VALUE = '-';

type AccountPopup = 'logout' | 'withdraw';

// 5-3-1 프로필 조회. 회원 전용 layout(MemberGuard)이 회원일 때만 그리므로 user가 있습니다.
export const MyPageView = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [openPopup, setOpenPopup] = useState<AccountPopup | null>(null);
  const closePopup = () => setOpenPopup(null);
  const { logout, isPending: isLoggingOut } = useLogout();
  const { withdraw, isPending: isWithdrawing } = useWithdraw({ onSessionExpired: closePopup });

  if (!user) return null;

  return (
    <div className='screen-bg-plain flex flex-1 flex-col'>
      <Header left={<HeaderBackButton onClick={() => router.back()} />} center={<HomeLogo />} />
      <main className='flex flex-1 flex-col gap-[2.5rem]'>
        <PageTitle>{`${user.nickname}님의 프로필`}</PageTitle>

        <ProfileContent>
          <InfoField label='이름' value={user.nickname} />
          <InfoField label='이메일' value={user.email ?? EMPTY_VALUE} />
          <InfoField label='정산정보' value={user.settlementInfo ?? EMPTY_VALUE} />
        </ProfileContent>
        <Footer className='gap-[2.5rem]'>
          <div className='flex items-center gap-[0.8rem] caption-rg-12 text-text-white'>
            <ButtonBase onClick={() => setOpenPopup('logout')}>로그아웃</ButtonBase>
            <span aria-hidden='true'>|</span>
            <ButtonBase onClick={() => setOpenPopup('withdraw')}>회원탈퇴</ButtonBase>
          </div>
          <FooterButton onClick={() => router.push(ROUTES.myPageEdit)}>수정하기</FooterButton>
        </Footer>
      </main>
      {/* 요청 중에는 닫지 못하게 막아, 결과가 나오기 전에 다른 동작을 하지 않게 합니다. */}
      <Popup
        open={openPopup === 'logout'}
        onClose={closePopup}
        dismissible={!isLoggingOut}
        title='로그아웃 할까요?'
        actions={
          <>
            <PopupButton disabled={isLoggingOut} onClick={closePopup}>
              취소
            </PopupButton>
            <PopupButton disabled={isLoggingOut} onClick={logout}>
              로그아웃
            </PopupButton>
          </>
        }
      />
      <Popup
        open={openPopup === 'withdraw'}
        onClose={closePopup}
        dismissible={!isWithdrawing}
        title='정말 탈퇴할까요?'
        description='탈퇴 시 계정 정보, 주최한 이벤트·대표 사진, AI 체크리스트, 연결된 참석 응답이 즉시 영구 삭제되며 진행 중인 초대장 링크도 즉시 만료됩니다.'
        actions={
          <>
            <PopupButton disabled={isWithdrawing} onClick={closePopup}>
              취소
            </PopupButton>
            <PopupButton tone='danger' disabled={isWithdrawing} onClick={withdraw}>
              탈퇴하기
            </PopupButton>
          </>
        }
      />
    </div>
  );
};
