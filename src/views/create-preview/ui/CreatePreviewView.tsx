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
    fieldErrors,
    failed,
    invitation,
    eventType,
    hasReminder,
    status,
    isSubmitting,
    canComplete,
    handleComplete,
    handleBack,
    handleReminder,
    handleRetryAuth,
  } = useCreatePreview();

  return (
    // 3-4는 기본 단색 배경입니다(BUG-004).
    <div className='screen-bg-plain flex flex-1 flex-col'>
      <Header left={<HeaderBackButton onClick={handleBack} disabled={isSubmitting} />} />
      <main className='flex flex-1 flex-col' aria-busy={!invitation || isSubmitting}>
        <PageTitle>초대장을 확인해주세요</PageTitle>
        {status === 'error' ? (
          <div className='mb-[1.2rem] text-center caption-rg-12'>
            <p role='alert'>로그인 상태를 확인하지 못했어요. 다시 시도해주세요.</p>
            <TextButton type='button' onClick={() => void handleRetryAuth()}>
              다시 확인하기
            </TextButton>
          </div>
        ) : null}
        <section aria-label='초대장 미리보기' className='relative mt-[1.5rem] flex flex-1 flex-col'>
          {/*
            내지 안에서만 스크롤하면 나머지 영역이 고정되어 읽기 어려워, 내지를 시안 높이 이상으로 두고 내용만큼 늘린 뒤 페이지 전체를 스크롤합니다(#182).
            3-4 시안의 봉투 위치(내지 하단부터 봉투 하단까지)는 그대로 두기 위해 growable 대신 내지 높이만 바꿉니다.
          */}
          {invitation && eventType ? (
            <Envelope
              className='flex-1'
              paperClassName='h-auto min-h-[112.821cqw]'
              icon={
                <Image
                  src={EVENT_TYPE_META[eventType].image}
                  alt={EVENT_TYPE_META[eventType].label}
                  sizes='(max-width: 550px) 38vw, 212px'
                  className='object-contain'
                />
              }
            >
              {/* 마지막 문구가 봉투 앞면 위에 오도록 내지 하단부터 앞면 상단까지의 높이(38.172cqw)를 아래 여백으로 둡니다. */}
              <InvitationCard invitation={invitation} className='pb-[38.172cqw]' />
            </Envelope>
          ) : null}
          {/* 봉투 하단 위로 버튼을 겹치고, 리마인드 링크도 함께 배치합니다. 버튼 아래 여백(2rem)이 줄어도 봉투 위치는 그대로 두도록 겹침 값을 맞춥니다. */}
          <Footer className='-mt-[4.8rem]'>
            <TextButton
              type='button'
              variant='lime'
              onClick={handleReminder}
              disabled={!invitation || isSubmitting}
            >
              {hasReminder ? '게스트 리마인드 알림 수정하기' : '게스트 리마인드 알림 설정하기'}
            </TextButton>
            {/* 오류가 없을 때는 자리를 차지하지 않아 리마인드 버튼과 하단 버튼 사이가 시안대로 1.5rem입니다. */}
            <div role={failed ? 'alert' : undefined} className='empty:hidden'>
              {fieldErrors.map(({ field, message }) => (
                <p key={JSON.stringify([field, message])} className='caption-rg-12 text-text-error'>
                  {message}
                </p>
              ))}
            </div>
            <FooterButton
              type='button'
              className={failed ? 'border-text-error text-text-error' : undefined}
              disabled={!canComplete}
              onClick={handleComplete}
            >
              초대장 완성하기
            </FooterButton>
          </Footer>
        </section>
      </main>
    </div>
  );
};
