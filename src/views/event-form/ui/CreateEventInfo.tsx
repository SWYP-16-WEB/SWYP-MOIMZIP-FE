'use client';

import { TextButton } from '@/shared/ui';

import { useCreateEvent } from '../model/useCreateEvent';
import { EventForm } from './EventForm';
import { EventPhotoAction } from './EventPhotoAction';

export const CreateEventInfo = () => {
  const form = useCreateEvent();

  return (
    <>
      {!form.storageAvailable ? (
        <p role='status' className='caption-rg-12 text-brand-lime'>
          브라우저에 임시 저장할 수 없어요. 이 화면을 닫으면 입력 내용이 사라질 수 있어요.
        </p>
      ) : null}
      <EventForm
        mode='create'
        step={form.step}
        values={form.values}
        eventType={form.eventType}
        disabled={!form.isRestored}
        canSubmit={form.canSubmit}
        onChange={form.handleChange}
        onBack={form.handleBack}
        onSubmit={form.handleSubmit}
        photoAction={
          <EventPhotoAction
            photo={form.photo}
            disabled={!form.isRestored || form.photo.isUploading}
          />
        }
        settlementReminderAction={
          form.showSettlementReminder ? (
            <TextButton
              variant='lime'
              disabled={!form.canSetSettlementReminder}
              className='mt-[2.5rem] self-center'
              onClick={form.handleSettlementReminder}
            >
              정산정보 리마인드 알림 설정하기
            </TextButton>
          ) : null
        }
      />
    </>
  );
};
