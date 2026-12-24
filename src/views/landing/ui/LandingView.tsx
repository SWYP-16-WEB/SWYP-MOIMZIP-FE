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
      <main className='flex flex-1 flex-col gap-[2.5rem]'>
        {/*
          새 이벤트 만들기. 740px 시안에서 남는 높이 없이 꼭 맞고, 화면이 더 길면 가운데에 놓입니다.
          버튼 아래 1.2rem을 두어 관리 코드 라벨까지 시안 간격(3.7rem)을 맞춥니다.
        */}
        <section
          aria-label='새 이벤트 만들기'
          className='flex flex-1 flex-col items-center justify-center pb-[1.2rem]'
        >
          {/*
            이미지(그림자 포함)가 콘텐츠 폭보다 넓으므로 화면 폭까지 넓힌 뒤 좌우 넘침만 잘라 가로 스크롤을 막습니다.
            봉투 폭이 시안(243.56px)과 같도록 이미지를 37.03rem으로 그리고(424 × 0.8735),
            봉투 위 투명한 그림자 영역(1.55rem)은 설명 문구 아래에 겹쳐 자리를 차지하지 않게 합니다.
          */}
          <div className='mx-[-2rem] mt-[-1.55rem] flex justify-center self-stretch overflow-x-clip'>
            <Image
              src={invitationImage}
              alt=''
              unoptimized
              loading='eager'
              className='size-[37.03rem] max-w-none shrink-0'
            />
          </div>
          {/* 버튼은 이미지 아래 그림자 영역에 겹쳐 봉투 아래 4.3rem에 둡니다. */}
          <PrimaryButton
            size='small'
            onClick={() => {
              trackEvent('click_create_event', { user_type: 'light' });
              router.push(ROUTES.createType);
            }}
            className='relative mt-[-1.99rem] rounded-[2.4rem] px-[1.25rem] py-[1.1rem]'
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
