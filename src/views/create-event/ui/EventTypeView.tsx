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

export const EventTypeView = () => {
  const router = useRouter();
  const auth = useAuth();
  const formId = useId();
  const { draft, isRestored, updateDraft } = useCreateEventDraft();
  const canContinue = isRestored && draft.eventType !== null;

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
    <div className='screen-bg-plain flex flex-1 flex-col'>
      <Header left={<HeaderBackButton onClick={handleBack} />} />
      <main className='flex flex-1 flex-col'>
        <PageTitle>어떤 이벤트인가요?</PageTitle>
        <form id={formId} onSubmit={handleSubmit} aria-busy={!isRestored}>
          <fieldset className='mx-auto mt-[3.2rem] grid w-full max-w-[34.7rem] grid-cols-2 gap-[1.3rem]'>
            <legend className='sr-only'>모임 유형 선택</legend>
            {EVENT_TYPES.map((eventType) => {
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
        <Footer fixed>
          <FooterButton type='submit' form={formId} disabled={!canContinue}>
            다음
          </FooterButton>
        </Footer>
      </main>
    </div>
  );
};
