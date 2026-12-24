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
        {/*
          화면 높이에 따라 시안이 다릅니다. 800px 이상은 844px 시안, 그보다 짧으면 740px 시안을 따릅니다.
          740px 시안은 봉투가 화면 바닥까지 닿고 하단 영역이 그 위에 놓이므로, 둘을 grid의 같은 칸에 겹칩니다.
          이때 봉투 앞면 그림자가 화면 밖으로 나가 스크롤이 생기지 않도록 세로도 잘라냅니다.
        */}
        <section
          aria-label='초대장 미리보기'
          className='relative mt-[1.5rem] flex flex-1 flex-col [@media(max-height:799px)]:mt-[1rem] [@media(max-height:799px)]:grid'
        >
          {/*
            내지 안에서만 스크롤하면 나머지 영역이 고정되어 읽기 어려워, 내지를 시안 높이 이상으로 두고 내용만큼 늘린 뒤 페이지 전체를 스크롤합니다(#182).
            growable의 기본값은 3-2 시안 기준이라, 내지 높이와 내지 하단부터 봉투 하단까지의 여백은 3-4 시안 값으로 바꿉니다.
          */}
          {invitation && eventType ? (
            <Envelope
              growable
              className='flex-1 [@media(max-height:799px)]:overflow-y-clip [@media(max-height:799px)]:[grid-area:1/1]'
              stageClassName='pb-[18.026cqw] [@media(max-height:799px)]:pb-[30.462cqw]'
              paperClassName='[@media(max-height:799px)]:min-h-[102.564cqw]'
              icon={
                <Image
                  src={EVENT_TYPE_META[eventType].image}
                  alt={EVENT_TYPE_META[eventType].label}
                  sizes='(max-width: 550px) 38vw, 212px'
                  className='object-contain'
                />
              }
            >
              {/* 마지막 문구가 봉투 앞면 위에 오도록 내지 하단부터 앞면 상단까지의 높이를 아래 여백으로 둡니다. */}
              <InvitationCard
                invitation={invitation}
                className='pb-[38.172cqw] [@media(max-height:799px)]:pb-[25.736cqw]'
              />
            </Envelope>
          ) : null}
          {/* 봉투 하단 위로 버튼을 겹치고, 리마인드 링크도 함께 배치합니다. 버튼 아래 여백(2rem)이 줄어도 봉투 위치는 그대로 두도록 겹침 값을 맞춥니다. */}
          <Footer className='-mt-[4.8rem] [@media(max-height:799px)]:mt-auto [@media(max-height:799px)]:gap-[1rem] [@media(max-height:799px)]:[grid-area:1/1]'>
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
