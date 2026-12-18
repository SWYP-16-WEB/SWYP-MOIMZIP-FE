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
      <main className='flex flex-1 flex-col gap-[1.5rem]'>
        <section>
          <PageTitle>나의 초대장</PageTitle>
          <p className='h-[1.8rem] text-center caption-rg-12 text-text-white'>
            {event.edited ? '수정됨' : null}
          </p>
        </section>

        <section aria-label='초대장' className='flex flex-col pt-[0.7rem]'>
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
          className='mt-[5.2rem] flex flex-wrap justify-center gap-[1rem]'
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
          // 링크 칸과 하단 버튼 사이에 링크 복사 토스트(4.4rem)가 뜨므로, 토스트 위아래 간격(1.5rem)까지 더해 최소 7.4rem을 둡니다. (main gap 1.5rem + 5.9rem)
          className='mb-[5.9rem] shrink-0'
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
