'use client';

import { HomeLogo, KakaoLoginButton } from '@/features/auth';
import { EXTERNAL_LINKS } from '@/shared/config/externalLinks';
import { Footer, Header, HeaderBackButton, PageTitle } from '@/shared/ui';

import { useLogin } from '../model/useLogin';

export const LoginView = () => {
  const { isHidden, handleBack, handleLogin } = useLogin();

  if (isHidden) return null;

  return (
    <>
      <Header left={<HeaderBackButton onClick={handleBack} />} center={<HomeLogo />} />
      <main className='flex flex-1 flex-col'>
        <PageTitle className='mt-[2rem]'>로그인이 필요해요</PageTitle>
        <section aria-label='카카오 로그인' className='flex flex-1 items-center justify-center'>
          <KakaoLoginButton type='button' onClick={handleLogin} />
        </section>
        {/* 하단 안내는 CTA 버튼이 아니어서, 짧은 화면에서 로그인 버튼을 가리지 않도록 고정하지 않습니다. */}
        <Footer className='static'>
          <ul className='flex min-h-[13.5rem] w-full list-disc flex-col justify-center gap-[1.8rem] rounded-[1rem] bg-brand-primary/10 py-[1rem] pr-[1.5rem] pl-[3rem] caption-rg-12 break-keep text-brand-light'>
            <li>
              <a
                href={EXTERNAL_LINKS.privacyNotice}
                target='_blank'
                rel='noopener noreferrer'
                className='underline underline-offset-[0.2rem]'
              >
                로그인 시 개인정보 처리 안내에 동의하게 됩니다.
                <span className='sr-only'> (새 탭에서 열림)</span>
              </a>
            </li>
            <li>나만의 초대장을 만들고, 참석자 관리부터 모임 준비까지 이용할 수 있습니다.</li>
          </ul>
        </Footer>
      </main>
    </>
  );
};
