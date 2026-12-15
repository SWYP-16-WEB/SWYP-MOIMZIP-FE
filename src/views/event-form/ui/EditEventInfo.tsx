'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

import type { EventDetail } from '@/entities/event';
import { ROUTES } from '@/shared/config/routes';
import { Header, HeaderBackButton, IconButton, PageTitle, Popup, PopupButton } from '@/shared/ui';

import { useEditEvent } from '../model/useEditEvent';
import { useEditEventDetail } from '../model/useEditEventDetail';
import { EventForm } from './EventForm';
import { EventPhotoAction } from './EventPhotoAction';

interface EditEventFormProps {
  event: EventDetail;
  retryAction: ReactNode;
}

const EditEventForm = ({ event, retryAction }: EditEventFormProps) => {
  const form = useEditEvent(event);
  return (
    <>
      {retryAction}
      <EventForm
        mode='edit'
        values={form.values}
        originalValues={form.originalValues}
        eventType={event.eventType}
        disabled={form.saving}
        submitDisabled={form.uploadingPhoto}
        submitFailed={form.hasSubmitError}
        invalidFields={form.invalidFields}
        onChange={form.handleChange}
        onBack={form.handleBack}
        onSubmit={form.handleSubmit}
        photoAction={
          <EventPhotoAction
            hasPhoto={form.hasPhoto}
            disabled={form.saving || form.uploadingPhoto}
            uploading={form.uploadingPhoto}
            failed={form.photoUploadFailed}
            onSelect={form.handleSelectPhoto}
            onRemove={form.handleRemovePhoto}
          />
        }
      />
      <Popup
        open={form.leaveOpen}
        onClose={form.handleCancelLeave}
        title='수정을 그만둘까요?'
        description='지금 나가면 변경한 내용이 저장되지 않아요.'
        actions={
          <>
            <PopupButton type='button' onClick={form.handleCancelLeave}>
              계속 수정
            </PopupButton>
            <PopupButton type='button' onClick={form.handleConfirmLeave}>
              나가기
            </PopupButton>
          </>
        }
      />
    </>
  );
};

interface EditEventInfoProps {
  eventId: string;
}

export const EditEventInfo = ({ eventId }: EditEventInfoProps) => {
  const router = useRouter();
  const query = useEditEventDetail(eventId);
  const retryAction =
    query.isError && !query.leaving ? (
      <IconButton
        aria-label='다시 불러오기'
        variant='plain'
        icon={<span className='title-b-24'>↻</span>}
        disabled={query.isFetching}
        onClick={() => {
          void query.refetch();
        }}
      />
    ) : null;
  if (query.data && !query.leaving)
    return <EditEventForm key={eventId} event={query.data} retryAction={retryAction} />;
  return (
    <>
      <Header left={<HeaderBackButton onClick={() => router.replace(ROUTES.event(eventId))} />} />
      <main className='flex flex-1 flex-col' aria-busy={query.isFetching}>
        <PageTitle>초대장 수정하기</PageTitle>
        {/* 확정되지 않은 조회 실패 문구는 추가하지 않고 재시도 동작을 제공합니다. */}
        <div className='flex flex-1 items-center justify-center'>{retryAction}</div>
      </main>
    </>
  );
};
