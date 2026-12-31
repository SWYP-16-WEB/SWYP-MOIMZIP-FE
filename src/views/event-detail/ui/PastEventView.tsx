'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';

import {
  EVENT_TYPE_META,
  type EventDetail,
  getSettlementReminderAction,
  InvitationCard,
  SETTLEMENT_REMINDER_ACTION_LABEL,
} from '@/entities/event';
import { ROUTES } from '@/shared/config/routes';
import { useMinuteClock } from '@/shared/hooks/useMinuteClock';
import {
  Envelope,
  Footer,
  FooterButton,
  Header,
  HeaderBackButton,
  PageTitle,
  TextButton,
} from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

interface PastEventViewProps {
  event: EventDetail;
}

// 1-3 지난 이벤트의 추억 (완료된 이벤트 상세, API-09 status DONE)
export const PastEventView = ({ event }: PastEventViewProps) => {
  const router = useRouter();
  const eventTypeMeta = EVENT_TYPE_META[event.eventType];
  const { now } = useMinuteClock();
  const settlementReminderAction = now ? getSettlementReminderAction(event, now.getTime()) : null;
  const handleBack = () => router.back();
  // 2-3에서 돌아오면 1-3이 다시 열리므로, 기록에 1-3이 두 번 쌓여 [닫기]를 두 번 누르지 않도록 replace로 이동합니다.
  const handleSettlementReminder = () =>
    router.replace(ROUTES.eventSettlementReminder(String(event.eventId)));

  return (
    <>
      <Header left={<HeaderBackButton onClick={handleBack} />} />
      <main className='flex flex-1 flex-col gap-[1rem]'>
        <PageTitle className='-mb-[0.5rem]'>지난 이벤트의 추억이에요</PageTitle>
        {/* 하단 빈 칸(7.2rem, 정산 리마인드 버튼이 있으면 4.1rem 추가)과 그 앞 간격(1rem)만큼 봉투를 내려 화면 바닥에 닿게 합니다. */}
        <section
          aria-label='지난 이벤트'
          className={cn(
            'flex flex-1 flex-col',
            settlementReminderAction ? '-mb-[12.3rem]' : '-mb-[8.2rem]',
          )}
        >
          {/*
            내지 안에서만 스크롤하고 제목·봉투·버튼은 고정합니다. 봉투 앞면 위를 드래그해도 내지가 스크롤됩니다.
            아이콘 크기와 내지 하단부터 봉투 하단까지의 여백은 1-3 740px 시안 값입니다.
            내지 끝에는 내지 하단부터 앞면 상단까지의 높이(28.176cqw)만큼 빈 공간을 두어, 끝까지 스크롤하면 마지막 문구가 앞면 위로 올라옵니다.
          */}
          <Envelope
            scrollable
            className='flex-1 basis-0 overflow-y-clip'
            iconClassName='-mb-[10cqw] size-[38.462cqw]'
            stageClassName='pb-[27.892cqw]'
            coveredSpaceClassName='h-[28.176cqw]'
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
        <Footer fixed className='gap-[1.5rem]'>
          {settlementReminderAction ? (
            <TextButton variant='lime' onClick={handleSettlementReminder}>
              {SETTLEMENT_REMINDER_ACTION_LABEL[settlementReminderAction]}
            </TextButton>
          ) : null}
          <FooterButton onClick={handleBack}>닫기</FooterButton>
        </Footer>
      </main>
    </>
  );
};
