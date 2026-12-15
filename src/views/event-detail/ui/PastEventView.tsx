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
      <main className='flex flex-1 flex-col'>
        <PageTitle>지난 이벤트의 추억이에요</PageTitle>
        <section
          aria-label='지난 이벤트'
          className='mt-[1.3rem] -mb-[2.078rem] flex flex-1 flex-col'
        >
          <Envelope
            scrollable
            className='flex-1 basis-0'
            icon={
              <Image
                src={eventTypeMeta.image}
                alt={eventTypeMeta.label}
                sizes='(max-width: 550px) 38vw, 212px'
                className='object-contain'
              />
            }
          >
            {/* 참석 인원은 보관 중인 응답의 참석 수이며, 응답이 없으면 0명입니다. */}
            <InvitationCard
              invitation={event}
              variant='past'
              attendeeCount={event.attendingCount ?? 0}
            />
          </Envelope>
        </section>
        <Footer className='relative z-40'>
          <FooterButton onClick={handleClose}>닫기</FooterButton>
        </Footer>
      </main>
    </>
  );
};
