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
    // 3-4는 기본 단색 + 블루 센터 그라디언트 배경입니다.
    <div className='screen-bg-center flex flex-1 flex-col'>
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
          740px 시안 기준입니다. (840px 이하 화면에서 스크롤이 생기지 않도록 시안을 740px로 맞춤)
          봉투가 화면 바닥까지 닿고 하단 영역이 그 위에 놓이므로, 둘을 grid의 같은 칸에 겹칩니다.
          이때 봉투 앞면 그림자가 화면 밖으로 나가 스크롤이 생기지 않도록 세로도 잘라냅니다.
        */}
        <section aria-label='초대장 미리보기' className='relative mt-[0.5rem] grid flex-1'>
          {invitation && eventType ? (
            /*
              내용이 길면 편지지(내지) 안에서만 스크롤하고 제목·봉투·버튼은 고정합니다. 봉투 앞면 위를 드래그해도 내지가 스크롤됩니다.
              - 아이콘(--icon): 시안 크기(38.462cqw)를 넘지 않고, 화면이 시안(390:740)보다 짧거나 가로로 넓으면 내지가 쓸 높이를 남기도록 줄입니다.
                내지와 겹치는 높이도 아이콘의 26%(시안 39/150)로 함께 줄입니다.
              - 내지 하단부터 봉투 하단까지의 여백은 3-4 시안 값이고, 내지 끝에는 앞면에 가려지는 높이(25.736cqw)만큼 빈 공간을 두어
                끝까지 스크롤하면 마지막 문구가 앞면 위로 올라옵니다.
            */
            <Envelope
              scrollable
              className='flex-1 basis-0 overflow-y-clip [--icon:max(24cqw,min(38.462cqw,calc((100dvh-35.7rem-56.198cqw)/0.74)))] [grid-area:1/1]'
              iconClassName='-mb-[calc(var(--icon)*0.26)] size-(--icon)'
              stageClassName='pb-[30.462cqw]'
              coveredSpaceClassName='h-[25.736cqw]'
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
          {/* 봉투 위 같은 칸 맨 아래에 리마인드 링크와 버튼을 1rem 간격으로 겹쳐 둡니다. */}
          <Footer className='mt-auto gap-[1rem] [grid-area:1/1]'>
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
