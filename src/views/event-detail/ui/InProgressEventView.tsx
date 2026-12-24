'use client';

import Image from 'next/image';

import { EVENT_TYPE_META, type EventDetail, InvitationCard } from '@/entities/event';
import {
  CopyField,
  Envelope,
  Footer,
  FooterButtonGroup,
  FooterGroupButton,
  Header,
  HeaderBackButton,
  PageTitle,
  TextButton,
} from '@/shared/ui';

import { useInProgressEvent } from '../model/useInProgressEvent';

interface InProgressEventViewProps {
  event: EventDetail;
}

// 6-1 나의 초대장 (진행 중인 이벤트 상세, API-09 status IN_PROGRESS)
export const InProgressEventView = ({ event }: InProgressEventViewProps) => {
  const {
    shareUrl,
    shareDisabled,
    handleCopyLink,
    handleShare,
    handleBack,
    handleEdit,
    handleRsvps,
    handleChecklist,
    handleComplete,
  } = useInProgressEvent(event);
  const eventTypeMeta = EVENT_TYPE_META[event.eventType];

  return (
    <>
      <Header left={<HeaderBackButton onClick={handleBack} />} />
      {/*
        화면 높이에 따라 시안이 다릅니다. 844px 이상은 844px 시안, 그보다 짧으면 740px 시안을 따릅니다. (토스트 위치 기준과 같음)
        740px 시안은 제목 1rem 아래에 아이콘이 오고, 링크 복사 토스트가 칩 위에 떠서(data-toast-above-actions) 링크 칸 아래 토스트 자리를 두지 않습니다.
      */}
      <main className='flex flex-1 flex-col gap-[1rem]' data-toast-above-actions=''>
        <section>
          <PageTitle>나의 초대장</PageTitle>
          {/* 740px 시안에는 '수정됨' 자리가 없어, 수정하지 않은 이벤트는 자리를 차지하지 않습니다. */}
          <p className='h-[1.8rem] text-center caption-rg-12 text-text-white [@media(max-height:843px)]:empty:hidden'>
            {event.edited ? '수정됨' : null}
          </p>
        </section>

        <section
          aria-label='초대장'
          className='flex flex-col pt-[0.7rem] [@media(max-height:843px)]:pt-0'
        >
          {/* 시안에서 봉투·아이콘이 가운데보다 2px 왼쪽에 있습니다. (2 / 390) */}
          <Envelope
            size='small'
            className='-translate-x-[0.513%]'
            icon={
              <Image
                src={eventTypeMeta.image}
                alt={eventTypeMeta.label}
                sizes='(max-width: 550px) 28vw, 155px'
                className='object-contain'
              />
            }
          >
            <InvitationCard invitation={{ ...event, edited: false }} size='small' />
          </Envelope>
        </section>

        <section
          role='group'
          aria-label='초대장 관리'
          className='mt-[5.2rem] flex flex-wrap justify-center gap-[1rem] [@media(max-height:843px)]:mt-[3.7rem]'
        >
          <TextButton variant='lime' onClick={handleEdit}>
            수정하기
          </TextButton>
          <TextButton variant='lime' onClick={handleRsvps}>
            참석 현황 확인하기
          </TextButton>
          <TextButton onClick={handleChecklist}>준비물 체크리스트</TextButton>
        </section>

        <CopyField
          // 844px 시안은 링크 칸과 하단 버튼 사이에 링크 복사 토스트(4.4rem)가 뜨므로, 토스트 위아래 간격(1.5rem)까지 더해 최소 7.4rem을 둡니다. (main gap 1rem + 5.9rem 이상)
          // 740px 시안은 토스트가 칩 위에 떠서 하단 버튼과 1rem만 띄웁니다.
          className='mb-[5.9rem] shrink-0 [@media(max-height:843px)]:mb-0'
          value={shareUrl}
          label='초대장 링크'
          onCopy={handleCopyLink}
          disabled={shareDisabled}
        />

        {/* 토스트 자리 */}
      </main>
      <Footer>
        <FooterButtonGroup aria-label='초대장 공유 및 완료'>
          <FooterGroupButton disabled={shareDisabled} onClick={handleShare}>
            공유하기
          </FooterGroupButton>
          <FooterGroupButton onClick={handleComplete}>완료</FooterGroupButton>
        </FooterButtonGroup>
      </Footer>
    </>
  );
};
