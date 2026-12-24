'use client';

import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { EventCard, myEventsQueryOptions } from '@/entities/event';
import { trackEvent } from '@/shared/analytics';
import { isSessionError } from '@/shared/api/apiError';
import { NextIcon } from '@/shared/assets';
import invitationImage from '@/shared/assets/images/invitation.svg';
import { ROUTES } from '@/shared/config/routes';
import { PageIntro, PrimaryButton, TextButton } from '@/shared/ui';

// 5-1 보관함은 내 모임 목록(API-09)의 앞 3개만 보여 줍니다.
const HOME_EVENTS_SIZE = 3;

export const MemberHomeView = () => {
  const router = useRouter();
  const { data, isError, error, isFetching, refetch } = useQuery(
    myEventsQueryOptions({ size: HOME_EVENTS_SIZE }),
  );
  const events = data?.items ?? [];
  // 세션 만료(401)는 MemberGuard가 로그인 화면으로 보내므로 다시 불러오기를 띄우지 않습니다.
  const isRetryableError = !data && isError && !isSessionError(error);

  return (
    <>
      <PageIntro
        title='새로운 이벤트를 만들어보세요'
        description='이벤트 종류와 날짜만 입력하면 시작할 수 있어요'
      />
      {/*
        제목 아래와 각 블록 사이를 모두 2.5rem 띄웁니다. (740px 시안)
        끝까지 스크롤하면 마지막 카드가 탭바에 가리지 않고 탭바 위 1rem에 오도록 아래 여백을 둡니다.
      */}
      <main className='flex flex-1 flex-col gap-[2.5rem] pt-[2.5rem] pb-[1rem]'>
        {/* 새 이벤트 만들기 */}
        <section
          aria-label='새 이벤트 만들기'
          className='flex fade-in flex-col items-center gap-[2.5rem]'
        >
          {/*
            봉투 일러스트 영역(Figma 21.9rem, 케이크 윗부분부터 봉투 아래까지).
            이미지(그림자 포함)는 봉투 폭이 시안(214.43px)과 같도록 32.6rem으로 그리고, 케이크 윗부분이 영역 맨 위에 오도록 올립니다.
          */}
          <div className='relative h-[21.9rem] w-full'>
            <Image
              src={invitationImage}
              alt=''
              unoptimized
              loading='eager'
              className='absolute top-[-5.15rem] left-1/2 size-[32.6rem] max-w-none -translate-x-1/2'
            />
          </div>
          <PrimaryButton
            size='small'
            onClick={() => {
              trackEvent('click_create_event', { user_type: 'member' });
              router.push(ROUTES.createType);
            }}
            className='rounded-[2.4rem] px-[1.3rem] py-[1.1rem]'
          >
            새 이벤트 만들기
          </PrimaryButton>
        </section>
        {/* 보관함 */}
        <section aria-labelledby='home-events-title' className='fade-in [animation-delay:100ms]'>
          <div className='flex items-center justify-between'>
            <h2 id='home-events-title' className='title-b-24'>
              보관함
            </h2>
            {events.length > 0 ? (
              <Link
                href={ROUTES.myEvents}
                className='-mr-[0.5rem] inline-flex items-center body-md-14 text-text-white'
              >
                더보기
                <span className='sr-only'> (내 모임)</span>
                <NextIcon aria-hidden='true' focusable='false' className='size-[1.6rem]' />
              </Link>
            ) : null}
          </div>
          {events.length > 0 ? (
            <ul className='mt-[2.5rem] flex flex-col gap-[1rem]'>
              {events.map((event) => (
                <li key={event.eventId}>
                  <EventCard event={event} />
                </li>
              ))}
            </ul>
          ) : isRetryableError ? (
            <div
              role='alert'
              className='mt-[1.5rem] flex flex-col items-center gap-[1.2rem] py-[3rem] text-center body-md-14 break-keep text-text-white/70'
            >
              <p>이벤트를 불러오지 못했어요.</p>
              <TextButton disabled={isFetching} onClick={() => void refetch()}>
                다시 불러오기
              </TextButton>
            </div>
          ) : data ? (
            <p className='mt-[1.5rem] py-[3rem] text-center body-md-14 break-keep text-text-white/70'>
              아직 만든 모임이 없어요. 첫 초대장을 만들어 볼까요?
            </p>
          ) : (
            <p role='status' aria-live='polite' className='sr-only'>
              이벤트를 불러오는 중이에요.
            </p>
          )}
        </section>
      </main>
    </>
  );
};
