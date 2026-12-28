'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import { useEffect, useId } from 'react';

import { EVENT_TYPE_META, EVENT_TYPES, type EventType } from '@/entities/event';
import { useAuth } from '@/entities/user';
import { clearCreateEventLoginEntry, useCreateEventDraft } from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';
import { Footer, FooterButton, Header, HeaderBackButton, PageTitle } from '@/shared/ui';

import { CategoryCard } from './CategoryCard';

// 시즌이 끝나 3-1에서만 숨기는 유형입니다. 이미 만든 이벤트는 그대로 표시해야 하므로 EVENT_TYPES에서는 지우지 않습니다.
const HIDDEN_EVENT_TYPES: readonly EventType[] = ['CHRISTMAS_PARTY', 'YEAR_END_PARTY'];
const SELECTABLE_EVENT_TYPES = EVENT_TYPES.filter(
  (eventType) => !HIDDEN_EVENT_TYPES.includes(eventType),
);

export const EventTypeView = () => {
  const router = useRouter();
  const auth = useAuth();
  const formId = useId();
  const { draft, isRestored, updateDraft } = useCreateEventDraft();
  // 숨기기 전에 고른 유형이 초안에 남아 있으면 화면에 선택 표시가 없으므로 다시 고르게 합니다.
  const canContinue =
    isRestored && SELECTABLE_EVENT_TYPES.some((eventType) => eventType === draft.eventType);

  useEffect(() => {
    clearCreateEventLoginEntry();
  }, []);

  const handleSelect = (eventType: EventType) => {
    updateDraft((current) => ({ eventType: current.eventType === eventType ? null : eventType }));
  };

  // 3-2에서 돌아온 3-1이 history상 3-2로 되돌아가지 않도록, 뒤로가기는 권한별 홈으로 명시적으로 이동합니다.
  // 회원 여부를 아직 모르면 1-1로 보내고, 1-1이 로그인 상태를 확인해 5-1로 넘깁니다.
  const handleBack = () =>
    router.replace(auth.status === 'member' ? ROUTES.memberHome : ROUTES.landing);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canContinue) return;
    router.push(ROUTES.createInfo);
  };

  return (
    // 3-1은 기본 단색 배경입니다(BUG-004).
    // 화면 높이에 맞춰 페이지는 스크롤하지 않고, 제목·하단 버튼은 고정한 채 유형 목록만 그 사이에서 스크롤합니다.
    <div className='screen-bg-plain flex h-dvh flex-col'>
      <Header left={<HeaderBackButton onClick={handleBack} />} />
      <main className='flex min-h-0 flex-1 flex-col'>
        <PageTitle>어떤 이벤트인가요?</PageTitle>
        {/*
          목록은 하단 버튼 위에서 끝납니다. 카드 테두리가 잘리지 않도록 좌우 여백까지 스크롤 영역을 넓히고,
          끝까지 스크롤했을 때 마지막 카드와 버튼 사이를 1.5rem 띄웁니다.
        */}
        <form
          id={formId}
          onSubmit={handleSubmit}
          aria-busy={!isRestored}
          className='-mx-[2rem] mt-[2rem] scrollbar-hide min-h-0 flex-1 overflow-y-auto overscroll-contain px-[2rem] pb-[1.5rem]'
        >
          <fieldset className='mx-auto grid w-full max-w-[34.7rem] grid-cols-2 gap-[1.3rem]'>
            <legend className='sr-only'>모임 유형 선택</legend>
            {SELECTABLE_EVENT_TYPES.map((eventType) => {
              const { label, image } = EVENT_TYPE_META[eventType];
              return (
                <CategoryCard
                  key={eventType}
                  type='button'
                  image={
                    <Image src={image} alt='' sizes='76px' className='size-full object-contain' />
                  }
                  selected={draft.eventType === eventType}
                  disabled={!isRestored}
                  onClick={() => handleSelect(eventType)}
                  className='w-full min-w-0'
                >
                  {eventType === 'CUSTOM' ? '직접 입력하기' : label}
                </CategoryCard>
              );
            })}
          </fieldset>
        </form>
        <Footer>
          <FooterButton type='submit' form={formId} disabled={!canContinue}>
            다음
          </FooterButton>
        </Footer>
      </main>
    </div>
  );
};
