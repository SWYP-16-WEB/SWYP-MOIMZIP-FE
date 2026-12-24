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
      {/*
        제목·봉투·하단 버튼 사이를 모두 3rem 띄웁니다. (하단 버튼은 고정이고, 그 자리만큼 FixedFooter가 빈 칸을 둡니다)
        화면 높이에 따라 시안이 다릅니다. 800px 이상은 844px 시안, 그보다 짧으면 740px 시안을 따릅니다. (3-4와 같은 기준)
        740px 시안은 제목과 아이콘 사이가 1rem이고, 봉투가 화면 바닥까지 닿아 하단 버튼이 그 위에 놓입니다.
      */}
      <main className='flex flex-1 flex-col gap-[3rem] [@media(max-height:799px)]:gap-[1rem]'>
        <PageTitle>지난 이벤트의 추억이에요</PageTitle>
        {/* 740px 시안에서는 하단 빈 칸(7.2rem)과 그 앞 간격(1rem)만큼 봉투를 내려 화면 바닥에 닿게 합니다. */}
        <section
          aria-label='지난 이벤트'
          className='flex flex-1 flex-col [@media(max-height:799px)]:-mb-[8.2rem]'
        >
          {/*
            내지 안에서 스크롤하면 하단 문구가 봉투 앞면에 가려져, 내지를 시안 높이 이상으로 두고 내용만큼 늘린 뒤 페이지 전체를 스크롤합니다.
            growable의 기본값은 3-2 시안 기준이라, 내지 높이와 내지 하단부터 봉투 하단까지의 여백은 1-3 시안 값으로 바꿉니다.
            740px 시안은 봉투 앞면 그림자가 화면 밖으로 나가 스크롤이 생기지 않도록 세로도 잘라냅니다.
          */}
          <Envelope
            growable
            className='flex-1 [@media(max-height:799px)]:overflow-y-clip'
            stageClassName='pb-[18.026cqw] [@media(max-height:799px)]:pb-[27.892cqw]'
            paperClassName='[@media(max-height:799px)]:min-h-[105.128cqw]'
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
              마지막 문구가 봉투 앞면 위에 오도록 내지 하단부터 앞면 상단까지의 높이를 아래 여백으로 둡니다.
            */}
            <InvitationCard
              invitation={event}
              variant='past'
              attendeeCount={event.attendingCount ?? 0}
              className='pb-[38.172cqw] [@media(max-height:799px)]:pb-[28.176cqw]'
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
