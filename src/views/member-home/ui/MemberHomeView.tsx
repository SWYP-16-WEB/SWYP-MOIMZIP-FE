'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

import { EventCard } from '@/entities/event';
import { trackEvent } from '@/shared/analytics';
import { NextIcon } from '@/shared/assets';
import invitationImage from '@/shared/assets/images/invitation.svg';
import { ROUTES } from '@/shared/config/routes';
import { PageIntro, PrimaryButton } from '@/shared/ui';

import { getMockHomeEvents } from '../model/mockHomeEvents';

export const MemberHomeView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const events = getMockHomeEvents(searchParams.get('events'));

  return (
    <main className='flex flex-1 flex-col'>
      <PageIntro
        title='새로운 이벤트를 만들어보세요'
        description='이벤트 종류와 날짜만 입력하면 시작할 수 있어요'
      />
      {/* 새 이벤트 만들기 */}
      <section
        aria-label='새 이벤트 만들기'
        className='relative mt-[4.3rem] flex fade-in flex-col items-center gap-[1.5rem]'
      >
        {/* 봉투 뒤의 그림자 */}
        <span
          aria-hidden='true'
          className='pointer-events-none absolute top-[1.4rem] left-1/2 size-[25rem] -translate-x-1/2 rounded-full bg-bg-primary/8 blur-[2.6rem]'
        />
        <Image
          src={invitationImage}
          alt=''
          unoptimized
          loading='eager'
          className='relative size-[23.8rem]'
        />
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
      <section
        aria-labelledby='home-events-title'
        className='relative z-10 mt-[2rem] -mb-[6.3rem] fade-in [animation-delay:100ms]'
      >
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
          <ul className='mt-[1.5rem] flex flex-col gap-[1rem]'>
            {events.map((event) => (
              <li key={event.eventId}>
                <EventCard event={event} />
              </li>
            ))}
          </ul>
        ) : (
          <p className='mt-[1.5rem] py-[3rem] text-center body-md-14 break-keep text-text-white/70'>
            아직 만든 모임이 없어요. 첫 초대장을 만들어 볼까요?
          </p>
        )}
      </section>
    </main>
  );
};
