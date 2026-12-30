'use client';

import { EVENT_STATUS_META, EventCard } from '@/entities/event';
import { ListCardBadge, PageIntro, TextButton } from '@/shared/ui';

import { useMyEventsQuery } from '../model/useMyEventsQuery';

const STATUS_LEGEND = [EVENT_STATUS_META.IN_PROGRESS, EVENT_STATUS_META.DONE];
const MESSAGE_CLASS_NAME =
  'flex flex-1 fade-in flex-col items-center justify-center gap-[1.2rem] text-center body-md-14 break-keep text-text-white/70';

export const MyEventsView = () => {
  const {
    events,
    isLoaded,
    isInitialError,
    isNextPageError,
    hasNextPage,
    isFetching,
    refetch,
    fetchNextPage,
    loadMoreRef,
  } = useMyEventsQuery();

  return (
    // 제목·범례·목록 사이를 모두 2rem 띄웁니다. 목록이 남은 높이 안에서 스크롤하도록 main 높이를 화면에 맞춥니다.
    <main
      className='screen-bg-plain flex h-[calc(100dvh-12rem)] flex-col gap-[2rem]'
      aria-busy={!isLoaded && isFetching}
    >
      <PageIntro
        title='나의 이벤트 보관함'
        description='진행중인 이벤트를 누르면 초대장을 수정할 수 있어요.'
      />
      {events.length > 0 ? (
        <>
          <ul aria-label='카드 색상 안내' className='flex fade-in gap-[1rem]'>
            {STATUS_LEGEND.map(({ label, tone }) => (
              <li key={label}>
                <ListCardBadge tone={tone}>{label}</ListCardBadge>
              </li>
            ))}
          </ul>
          <ul
            aria-label='내 이벤트 목록'
            className='relative z-10 -mx-[2rem] -mb-[7rem] flex min-h-0 flex-1 fade-in flex-col gap-[1rem] overflow-y-auto overscroll-contain px-[2rem] pb-[8rem]'
          >
            {events.map((event) => (
              <li key={event.eventId}>
                <EventCard event={event} />
              </li>
            ))}
            {hasNextPage ? (
              <li ref={loadMoreRef} className='flex justify-center py-[1rem]'>
                {isNextPageError ? (
                  <div role='alert' className='flex flex-col items-center gap-[1rem]'>
                    <p className='body-md-14 text-text-white/70'>이벤트를 불러오지 못했어요.</p>
                    <TextButton disabled={isFetching} onClick={() => void fetchNextPage()}>
                      다시 불러오기
                    </TextButton>
                  </div>
                ) : (
                  <span role='status' className='sr-only'>
                    이벤트를 더 불러오는 중이에요.
                  </span>
                )}
              </li>
            ) : null}
          </ul>
        </>
      ) : isInitialError ? (
        <div role='alert' className={MESSAGE_CLASS_NAME}>
          <p>이벤트를 불러오지 못했어요.</p>
          <TextButton disabled={isFetching} onClick={() => void refetch()}>
            다시 불러오기
          </TextButton>
        </div>
      ) : isLoaded ? (
        <p className={MESSAGE_CLASS_NAME}>아직 만든 모임이 없어요. 첫 초대장을 만들어 볼까요?</p>
      ) : (
        <p role='status' className='sr-only'>
          이벤트를 불러오는 중이에요.
        </p>
      )}
    </main>
  );
};
