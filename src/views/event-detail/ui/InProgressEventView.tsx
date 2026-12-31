'use client';

import Image from 'next/image';

import { EVENT_TYPE_META, type EventDetail, InvitationCard } from '@/entities/event';
import {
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
    shareDisabled,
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
        740px 시안 기준입니다. (840px 이하 화면에서 스크롤이 생기지 않도록 시안을 740px로 맞춤)
        수정 이력·봉투·칩·하단 버튼 사이를 모두 1.5rem 띄웁니다.
      */}
      <main className='flex flex-1 flex-col gap-[1.5rem]'>
        <section className='mb-[-1.5rem]'>
          <PageTitle>나의 초대장</PageTitle>
          {/* 수정 이력은 제목 바로 아래(제목 영역 하단보다 0.6rem 위)에 둡니다. 자리는 항상 비워 두어 봉투 위치를 고정합니다. */}
          <p className='-mt-[0.6rem] h-[1.8rem] text-center caption-rg-12 text-text-white'>
            {event.edited ? '수정됨' : null}
          </p>
        </section>

        {/*
          화면이 봉투가 가장 커지는 높이(약 670px)보다 길면 남는 공간을 봉투 위아래로 나눠, 봉투를 제목과 칩 사이 가운데에 둡니다.
          칩은 하단 버튼 쪽에 붙어 있습니다.
        */}
        <section aria-label='초대장' className='my-auto flex flex-col items-center'>
          {/*
            시안에서 봉투·아이콘이 가운데보다 2px 왼쪽에 있습니다. (2 / 390)
            아이폰 사파리처럼 화면이 약 670px보다 짧으면 봉투를 뺀 나머지 높이(26rem)를 빼고 남는 높이에 맞춰 봉투 폭을 줄입니다.
            봉투 높이는 폭의 약 1.06배이고 내부 크기는 폭 기준(cqw)이라 아이콘·카드도 같은 비율로 줄어듭니다.
            초대장을 읽을 수 있도록 27rem보다 작게 줄이지 않고, 그보다 짧은 화면은 페이지 전체를 스크롤합니다.
          */}
          <Envelope
            size='small'
            scrollable
            className='w-[min(calc(100%+4rem),max(27rem,calc((100dvh-26rem)/1.06)))] -translate-x-[0.513%]'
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
          className='mb-[1.5rem] flex flex-wrap justify-center gap-[1rem]'
        >
          <TextButton variant='lime' onClick={handleEdit}>
            수정하기
          </TextButton>
          <TextButton variant='lime' onClick={handleRsvps}>
            참석 현황 확인하기
          </TextButton>
          <TextButton onClick={handleChecklist}>준비물 체크리스트</TextButton>
        </section>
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
