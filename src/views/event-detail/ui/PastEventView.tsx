'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { EVENT_TYPE_META, type EventDetail, InvitationCard } from '@/entities/event';
import { ROUTES } from '@/shared/config/routes';
import { Envelope, Footer, FooterButton, Header, HeaderBackButton, PageTitle } from '@/shared/ui';

interface PastEventViewProps {
  event: EventDetail;
}

// 1-3 지난 이벤트의 추억 (완료된 이벤트 상세, API-09 status DONE)
export const PastEventView = ({ event }: PastEventViewProps) => {
  const router = useRouter();
  const eventTypeMeta = EVENT_TYPE_META[event.eventType];
  const handleClose = () => router.push(ROUTES.myEvents);

  return (
    <>
      <Header left={<HeaderBackButton onClick={handleClose} />} />
      {/* 제목·봉투·하단 버튼 사이를 모두 3rem 띄웁니다. (하단 버튼은 고정이고, 그 자리만큼 FixedFooter가 빈 칸을 둡니다) */}
      <main className='flex flex-1 flex-col gap-[3rem]'>
        <PageTitle>지난 이벤트의 추억이에요</PageTitle>
        <section aria-label='지난 이벤트' className='flex flex-1 flex-col'>
          {/*
            내지 안에서 스크롤하면 하단 문구가 봉투 앞면에 가려져, 내지를 시안 높이 이상으로 두고 내용만큼 늘린 뒤 페이지 전체를 스크롤합니다.
            1-3 시안의 봉투 위치(내지 하단부터 봉투 하단까지)는 그대로 두기 위해 growable 대신 내지 높이만 바꿉니다.
          */}
          <Envelope
            className='flex-1'
            paperClassName='h-auto min-h-[112.821cqw]'
            icon={
              <Image
                src={eventTypeMeta.image}
                alt={eventTypeMeta.label}
                sizes='(max-width: 550px) 38vw, 212px'
                className='object-contain'
              />
            }
          >
            {/*
              참석 인원은 보관 중인 응답의 참석 수이며, 응답이 없으면 0명입니다.
              마지막 문구가 봉투 앞면 위에 오도록 내지 하단부터 앞면 상단까지의 높이(38.172cqw)를 아래 여백으로 둡니다.
            */}
            <InvitationCard
              invitation={event}
              variant='past'
              attendeeCount={event.attendingCount ?? 0}
              className='pb-[38.172cqw]'
            />
          </Envelope>
        </section>
        <Footer fixed>
          <FooterButton onClick={handleClose}>닫기</FooterButton>
        </Footer>
      </main>
    </>
  );
};
