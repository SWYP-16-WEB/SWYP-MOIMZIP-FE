'use client';

import Image from 'next/image';
import { useId } from 'react';

import preparationImage from '@/shared/assets/images/event-preparation.png';
import invitationImage from '@/shared/assets/images/invitation-only.png';
import { Footer, FooterButton, Header, HeaderBackButton, PageTitle, TextButton } from '@/shared/ui';

import { useCreateOption } from '../model/useCreateOption';
import { FeatureCard } from './FeatureCard';

export const CreateOptionView = () => {
  const formId = useId();
  const {
    option,
    showAuthError,
    disabled,
    canContinue,
    handleSelect,
    handleSubmit,
    handleBack,
    handleRetryAuth,
  } = useCreateOption();

  return (
    // 3-3은 기본 단색 + 블루 센터 그라디언트 배경입니다(BUG-004).
    <div className='screen-bg-center flex flex-1 flex-col'>
      <Header left={<HeaderBackButton onClick={handleBack} />} />
      <main className='flex flex-1 flex-col'>
        <PageTitle>
          <span>
            <span className='text-brand-primary'>이벤트 준비</span>도<br />
            함께 해볼까요?
          </span>
        </PageTitle>
        <section
          aria-label='이벤트 준비 옵션'
          className='flex flex-1 flex-col justify-center pt-[3.3rem] pb-[6.6rem]'
        >
          <form id={formId} onSubmit={handleSubmit} aria-busy={disabled}>
            <fieldset
              className='mx-auto grid w-full max-w-[35rem] grid-cols-2 gap-[1.6rem]'
              disabled={disabled}
            >
              <legend className='sr-only'>준비 옵션 선택</legend>
              <FeatureCard
                type='button'
                image={
                  <Image
                    src={preparationImage}
                    alt=''
                    sizes='114px'
                    className='size-full object-contain'
                  />
                }
                description={'AI로 이벤트 기획 시에 필요한\n준비물까지 준비해드려요.'}
                selected={option === 'preparation'}
                onClick={() => handleSelect('preparation')}
                className='w-full min-w-0 px-[1.65rem] transition-colors duration-200 ease-out motion-reduce:transition-none'
              >
                AI로 준비물까지
              </FeatureCard>
              <FeatureCard
                type='button'
                image={
                  <Image
                    src={invitationImage}
                    alt=''
                    sizes='114px'
                    className='size-full object-contain'
                  />
                }
                description={'초대장 생성 · 공유만 가능해요.\nAI 준비보드는 없어요.'}
                selected={option === 'invitation'}
                onClick={() => handleSelect('invitation')}
                className='w-full min-w-0 px-[1.3rem] transition-colors duration-200 ease-out motion-reduce:transition-none'
              >
                초대장만
              </FeatureCard>
            </fieldset>
          </form>
          <p className='mx-auto mt-[2.5rem] max-w-[35rem] text-center caption-rg-12 break-keep'>
            로그인 하면 무엇을 사고 예약할지 AI가 체크리스트로 만들어 드려요.
            <br />
            마음에 안 들면 바로 고칠 수 있어요.
          </p>
          {showAuthError ? (
            <div className='mt-[1.2rem] text-center caption-rg-12'>
              <p role='alert'>로그인 상태를 확인하지 못했어요. 다시 시도해주세요.</p>
              <TextButton onClick={handleRetryAuth}>다시 확인하기</TextButton>
            </div>
          ) : null}
        </section>
        <Footer>
          <FooterButton type='submit' form={formId} disabled={!canContinue}>
            다음
          </FooterButton>
        </Footer>
      </main>
    </div>
  );
};
