'use client';

import { useSearchParams } from 'next/navigation';

import { EVENT_STATUS_META, EventCard } from '@/entities/event';
import { ListCardBadge, PageIntro } from '@/shared/ui';

import { getMockMyEvents } from '../model/mockMyEvents';

const STATUS_LEGEND = [EVENT_STATUS_META.IN_PROGRESS, EVENT_STATUS_META.DONE];

export const MyEventsView = () => {
  const searchParams = useSearchParams();
  const events = getMockMyEvents(searchParams.get('events'));

  return (
    <main className='flex h-[calc(100dvh-13.5rem)] flex-col'>
      <PageIntro
        title='나의 이벤트 보관함'
        description='진행중인 이벤트를 누르면 초대장을 수정할 수 있어요.'
      />
      {events.length > 0 ? (
        <>
          <ul aria-label='카드 색상 안내' className='mt-[3.1rem] flex fade-in gap-[1rem]'>
            {STATUS_LEGEND.map(({ label, tone }) => (
              <li key={label}>
                <ListCardBadge tone={tone}>{label}</ListCardBadge>
              </li>
            ))}
          </ul>
          <ul
            aria-label='내 이벤트 목록'
            className='relative z-10 -mx-[2rem] mt-[1.7rem] -mb-[8.5rem] flex min-h-0 flex-1 fade-in flex-col gap-[1rem] overflow-y-auto overscroll-contain px-[2rem] pb-[9.5rem]'
          >
            {events.map((event) => (
              <li key={event.eventId}>
                <EventCard event={event} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className='flex flex-1 fade-in items-center justify-center text-center body-md-14 break-keep text-text-white/70'>
          아직 만든 모임이 없어요. 첫 초대장을 만들어 볼까요?
        </p>
      )}
    </main>
  );
};
