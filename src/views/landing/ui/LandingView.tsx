'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { saveLoginEntryPoint, useAuth } from '@/entities/user';
import { HomeLogo } from '@/features/auth';
import { trackEvent } from '@/shared/analytics';
import invitationImage from '@/shared/assets/images/invitation.svg';
import { ROUTES } from '@/shared/config/routes';
import {
  Footer,
  FooterButton,
  Header,
  HeaderMyPageButton,
  PageIntro,
  PrimaryButton,
} from '@/shared/ui';

import { useHostCodeForm } from '../model/useHostCodeForm';
import { HostCodeForm } from './HostCodeForm';

export const LandingView = () => {
  const router = useRouter();
  const { status } = useAuth();
  const hostCodeForm = useHostCodeForm();

  useEffect(() => {
    if (status === 'member') router.replace(ROUTES.memberHome);
  }, [status, router]);

  const handleLoginClick = () => {
    saveLoginEntryPoint('landing_1_1');
    router.push(ROUTES.login);
  };

  // 1-1은 비회원 화면이므로 로그인 여부를 확인하기 전(loading)과 회원(이동 중)에는 그리지 않습니다.
  // 회원이 이동 전에 비회원 버튼(새 이벤트 만들기, 관리 코드, 로그인 아이콘)을 누르지 않게 하기 위해서입니다.
  if (status === 'loading' || status === 'member') return null;

  return (
    <>
      <Header center={<HomeLogo />} right={<HeaderMyPageButton onClick={handleLoginClick} />} />
      <PageIntro
        title='새로운 이벤트를 만들어보세요'
        description='이벤트 종류와 날짜만 입력하면 시작할 수 있어요'
      />
      <main className='flex flex-1 flex-col gap-[3rem]'>
        {/* 새 이벤트 만들기. 봉투 위·버튼 아래 여백(Figma 기준 1.2rem·5.1rem)을 맞추도록 아래쪽 여백을 더 둡니다. */}
        <section
          aria-label='새 이벤트 만들기'
          className='flex flex-1 flex-col items-center justify-center pb-[3.9rem]'
        >
          {/* 이미지(그림자 포함 42.4rem)가 콘텐츠 폭보다 넓으므로 화면 폭까지 넓힌 뒤 좌우 넘침만 잘라 가로 스크롤을 막습니다. */}
          <div className='mx-[-2rem] flex justify-center self-stretch overflow-x-clip'>
            <Image
              src={invitationImage}
              alt=''
              unoptimized
              loading='eager'
              className='size-[42.4rem] max-w-none shrink-0'
            />
          </div>
          {/* 버튼은 이미지의 그림자 영역에 겹쳐 봉투 아래 3rem에 둡니다. */}
          <PrimaryButton
            size='small'
            onClick={() => {
              trackEvent('click_create_event', { user_type: 'light' });
              router.push(ROUTES.createType);
            }}
            className='relative mt-[-4.2rem] rounded-[2.4rem] px-[1.25rem] py-[1.1rem]'
          >
            새 이벤트 만들기
          </PrimaryButton>
        </section>

        {/* 비회원 초대장 관리 코드 입력.*/}
        <section aria-label='관리 코드로 참석 현황 보기'>
          <HostCodeForm form={hostCodeForm} />
        </section>

        <Footer>
          <FooterButton
            type='submit'
            form={hostCodeForm.formId}
            disabled={hostCodeForm.isEmpty || hostCodeForm.isSubmitting}
            aria-busy={hostCodeForm.isSubmitting}
          >
            확인
          </FooterButton>
        </Footer>
      </main>
    </>
  );
};
