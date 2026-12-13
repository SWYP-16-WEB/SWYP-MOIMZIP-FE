'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import type { EventDetail } from '@/entities/event';
import { ROUTES } from '@/shared/config/routes';
import { Header, HeaderBackButton, IconButton, PageTitle } from '@/shared/ui';

import { useEditEvent } from '../model/useEditEvent';
import { useEditEventDetail } from '../model/useEditEventDetail';
import { EventForm } from './EventForm';
import { EventPhotoAction } from './EventPhotoAction';

interface EditEventFormProps {
  event: EventDetail;
  variant: string;
}

const EditEventForm = ({ event, variant }: EditEventFormProps) => {
  const form = useEditEvent(event, variant);
  return (
    <EventForm
      mode='edit'
      values={form.values}
      originalValues={form.originalValues}
      eventType={event.eventType}
      disabled={form.saving}
      onChange={form.handleChange}
      onBack={form.handleBack}
      onSubmit={form.handleSubmit}
      photoAction={
        <EventPhotoAction
          hasPhoto={form.hasPhoto}
          disabled={form.saving}
          onSelect={form.handleSelectPhoto}
          onRemove={form.handleRemovePhoto}
        />
      }
    />
  );
};

interface EditEventInfoProps {
  eventId: string;
}

export const EditEventInfo = ({ eventId }: EditEventInfoProps) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const variant = process.env.NODE_ENV === 'development' ? (searchParams.get('edit') ?? '') : '';
  const query = useEditEventDetail(eventId, variant);
  if (query.data && !query.leaving)
    return <EditEventForm key={`${eventId}:${variant}`} event={query.data} variant={variant} />;
  return (
    <>
      <Header left={<HeaderBackButton onClick={() => router.replace(ROUTES.event(eventId))} />} />
      <main className='flex flex-1 flex-col' aria-busy={query.isFetching}>
        <PageTitle>초대장 수정하기</PageTitle>
        <div className='flex flex-1 items-center justify-center'>
          {query.isError && !query.leaving ? (
            <IconButton
              aria-label='다시 불러오기'
              variant='plain'
              icon={<span className='title-b-24'>↻</span>}
              disabled={query.isFetching}
              onClick={() => {
                void query.refetch();
              }}
            />
          ) : null}
        </div>
      </main>
    </>
  );
};
