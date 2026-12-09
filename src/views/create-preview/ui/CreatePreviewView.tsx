'use client';

import Image from 'next/image';

import { EVENT_TYPE_META, InvitationCard } from '@/entities/event';
import {
  Envelope,
  Footer,
  FooterButton,
  Header,
  HeaderBackButton,
  PageTitle,
  TextButton,
} from '@/shared/ui';

import { useCreatePreview } from '../model/useCreatePreview';

export const CreatePreviewView = () => {
  const {
    invitation,
    eventType,
    hasReminder,
    status,
    isNavigating,
    canComplete,
    handleComplete,
    handleBack,
    handleReminder,
    handleRetryAuth,
  } = useCreatePreview();

  return (
    <>
      <Header left={<HeaderBackButton onClick={handleBack} disabled={isNavigating} />} />
      <main className='flex flex-1 flex-col' aria-busy={!invitation || isNavigating}>
        <PageTitle>초대장을 확인해주세요</PageTitle>
        <section
          aria-label='초대장 미리보기'
          className='relative mt-[1.3rem] mb-[2.3rem] flex flex-1 flex-col'
        >
          {invitation && eventType ? (
            <Envelope
              scrollable
              className='flex-1 basis-0'
              icon={
                <Image
                  src={EVENT_TYPE_META[eventType].image}
                  alt={EVENT_TYPE_META[eventType].label}
                  sizes='(max-width: 550px) 38vw, 212px'
                  className='object-contain'
                />
              }
            >
              <InvitationCard invitation={invitation} />
            </Envelope>
          ) : null}
          <div className='relative z-30 -mt-[4.9rem] flex shrink-0 justify-center pb-[2.3rem]'>
            <TextButton
              type='button'
              variant='lime'
              onClick={handleReminder}
              disabled={!invitation || isNavigating}
            >
              {hasReminder ? '게스트 리마인드 알림 수정하기' : '게스트 리마인드 알림 설정하기'}
            </TextButton>
          </div>
        </section>
        {status === 'error' ? (
          <div className='mb-[1.2rem] text-center caption-rg-12'>
            <p role='alert'>로그인 상태를 확인하지 못했어요. 다시 시도해주세요.</p>
            <TextButton type='button' onClick={() => void handleRetryAuth()}>
              다시 확인하기
            </TextButton>
          </div>
        ) : null}
        <Footer className='relative z-40'>
          <FooterButton type='button' disabled={!canComplete} onClick={handleComplete}>
            초대장 완성하기
          </FooterButton>
        </Footer>
      </main>
    </>
  );
};
