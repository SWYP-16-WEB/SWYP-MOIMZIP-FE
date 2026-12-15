'use client';

import Image from 'next/image';

import { EVENT_TYPE_META, InvitationCard } from '@/entities/event';
import {
  CopyField,
  Envelope,
  Footer,
  FooterButtonGroup,
  FooterGroupButton,
  Header,
  HeaderBackButton,
  IconButton,
  PageTitle,
  TextButton,
} from '@/shared/ui';

import { useEventDetail } from '../model/useEventDetail';

interface EventDetailViewProps {
  eventId: string;
}

// 6-1은 API-05 저장 결과와 동일한 API-09 상세 캐시를 표시합니다.
export const EventDetailView = ({ eventId }: EventDetailViewProps) => {
  const {
    event,
    isFetching,
    isError,
    canRetry,
    leaving,
    refetch,
    canEdit,
    shareUrl,
    shareDisabled,
    handleCopyLink,
    handleShare,
    handleBack,
    handleEdit,
    handleRsvps,
    handleChecklist,
    handleComplete,
  } = useEventDetail(eventId);
  if (!event || leaving)
    return (
      <>
        <Header left={<HeaderBackButton onClick={handleBack} />} />
        <main className='flex flex-1 flex-col' aria-busy={isFetching}>
          <PageTitle>나의 초대장</PageTitle>
          {isError && canRetry && !leaving ? (
            <IconButton
              aria-label='다시 불러오기'
              variant='plain'
              disabled={isFetching}
              icon={<span className='title-b-24'>↻</span>}
              onClick={() => {
                void refetch();
              }}
            />
          ) : null}
        </main>
      </>
    );
  const eventTypeMeta = EVENT_TYPE_META[event.eventType];

  return (
    <>
      <Header left={<HeaderBackButton onClick={handleBack} />} />
      <main className='flex flex-1 flex-col'>
        <PageTitle>나의 초대장</PageTitle>
        {isError && canRetry ? (
          <IconButton
            aria-label='다시 불러오기'
            variant='plain'
            disabled={isFetching}
            icon={<span className='title-b-24'>↻</span>}
            onClick={() => {
              void refetch();
            }}
          />
        ) : null}
        <section
          aria-label='초대장'
          className='flex flex-1 flex-col justify-center pt-[4rem] pb-[4.7rem]'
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
            <InvitationCard invitation={event} size='small' />
          </Envelope>
          <div
            role='group'
            aria-label='초대장 관리'
            className='mt-[4.88rem] flex flex-wrap justify-center gap-[1rem]'
          >
            {canEdit ? (
              <TextButton variant='lime' onClick={handleEdit}>
                수정하기
              </TextButton>
            ) : null}
            <TextButton variant='lime' onClick={handleRsvps}>
              참석 현황 확인하기
            </TextButton>
            {canEdit ? <TextButton onClick={handleChecklist}>준비물 체크리스트</TextButton> : null}
          </div>
        </section>
        <CopyField
          className='shrink-0'
          value={shareUrl}
          label='초대장 링크'
          onCopy={handleCopyLink}
          disabled={shareDisabled}
        />
        <Footer className='mt-[3rem]'>
          <FooterButtonGroup aria-label='초대장 공유 및 완료'>
            <FooterGroupButton disabled={shareDisabled} onClick={handleShare}>
              공유하기
            </FooterGroupButton>
            <FooterGroupButton onClick={handleComplete}>완료</FooterGroupButton>
          </FooterButtonGroup>
        </Footer>
      </main>
    </>
  );
};
