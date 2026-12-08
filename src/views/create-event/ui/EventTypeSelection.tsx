'use client';

import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import { useId } from 'react';

import { EVENT_TYPE_META, type EventType } from '@/entities/event';
import { useCreateEventDraft } from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';
import { Footer, FooterButton, Header, HeaderBackButton, PageTitle } from '@/shared/ui';

import { EVENT_TYPE_OPTIONS } from '../model/eventTypeOptions';
import { CategoryCard } from './CategoryCard';

export const EventTypeSelection = () => {
  const router = useRouter();
  const formId = useId();
  const { draft, isRestored, updateDraft } = useCreateEventDraft();
  const canContinue = isRestored && draft.eventType !== null;

  const handleSelect = (eventType: EventType) => {
    updateDraft({ eventType });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canContinue) return;
    router.push(ROUTES.createInfo);
  };

  return (
    <main className='flex flex-1 flex-col pb-[12rem]'>
      <Header left={<HeaderBackButton onClick={() => router.back()} />} />
      <PageTitle>어떤 이벤트인가요?</PageTitle>
      <form id={formId} onSubmit={handleSubmit} aria-busy={!isRestored}>
        <fieldset className='mx-auto mt-[3.2rem] grid w-full max-w-[34.7rem] grid-cols-2 gap-[1.3rem]'>
          <legend className='sr-only'>모임 유형 선택</legend>
          {EVENT_TYPE_OPTIONS.map((eventType) => {
            const { label, icon: Icon } = EVENT_TYPE_META[eventType];
            return (
              <CategoryCard
                key={eventType}
                type='button'
                image={<Icon className='size-full' focusable='false' />}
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
      <Footer className='fixed-center bottom-0 z-40 px-[2rem] pb-[max(3.5rem,env(safe-area-inset-bottom))]'>
        <FooterButton
          type='submit'
          form={formId}
          disabled={!canContinue}
          className='disabled:opacity-100'
        >
          다음
        </FooterButton>
      </Footer>
    </main>
  );
};
