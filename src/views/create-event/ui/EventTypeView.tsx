'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';
import { useEffect, useId } from 'react';

import { EVENT_TYPE_META, EVENT_TYPES, type EventType } from '@/entities/event';
import { clearCreateEventLoginEntry, useCreateEventDraft } from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';
import { Footer, FooterButton, Header, HeaderBackButton, PageTitle } from '@/shared/ui';

import { CategoryCard } from './CategoryCard';

export const EventTypeView = () => {
  const router = useRouter();
  const formId = useId();
  const { draft, isRestored, updateDraft } = useCreateEventDraft();
  const canContinue = isRestored && draft.eventType !== null;

  useEffect(() => {
    clearCreateEventLoginEntry();
  }, []);

  const handleSelect = (eventType: EventType) => {
    updateDraft((current) => ({ eventType: current.eventType === eventType ? null : eventType }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canContinue) return;
    router.push(ROUTES.createInfo);
  };

  return (
    <>
      <Header left={<HeaderBackButton onClick={() => router.back()} />} />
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
    </>
  );
};
