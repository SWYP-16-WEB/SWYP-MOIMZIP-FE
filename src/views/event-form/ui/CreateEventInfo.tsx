'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useAuth } from '@/entities/user';
import {
  clearCreateEventLoginEntry,
  type CreateEventDraft,
  useCreateEventDraft,
  useCreateEventPhoto,
} from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';
import { useToast } from '@/shared/ui';

import { type EventFormValues, getEventFormErrors } from '../model/eventForm';
import { EventForm } from './EventForm';
import { EventPhotoAction } from './EventPhotoAction';

const getFormValues = (draft: CreateEventDraft): EventFormValues => ({
  title: draft.title,
  date: draft.eventDate !== undefined ? draft.eventDate : (draft.eventAt?.slice(0, 10) ?? null),
  time: draft.eventTime ?? draft.eventAt?.slice(11, 16) ?? '',
  place: draft.place,
  fee: draft.fee === null ? '' : String(draft.fee),
  settlementInfo: draft.settlementInfo ?? '',
  rsvpDeadline: draft.rsvpDeadline,
});

export const CreateEventInfo = () => {
  const router = useRouter();
  const auth = useAuth();
  const { draft, isRestored, storageAvailable, updateDraft } = useCreateEventDraft();
  const { showToast } = useToast();
  const { photo, selectPhoto } = useCreateEventPhoto();

  useEffect(() => {
    clearCreateEventLoginEntry();
  }, []);

  useEffect(() => {
    if (
      !isRestored ||
      !storageAvailable ||
      draft.settlementInfo !== null ||
      auth.status !== 'member' ||
      !auth.user.settlementInfo
    )
      return;
    // 복원된 초안과 사용자가 직접 비운 문자열은 회원 정보로 덮어쓰지 않습니다.
    const settlementInfo = auth.user.settlementInfo;
    updateDraft((current) => (current.settlementInfo === null ? { settlementInfo } : {}));
  }, [auth, draft.settlementInfo, isRestored, storageAvailable, updateDraft]);

  const values = getFormValues(draft);

  const handleChange = (patch: Partial<EventFormValues>) => {
    updateDraft((current) => {
      const next = { ...getFormValues(current), ...patch };
      return {
        ...(patch.title !== undefined ? { title: next.title } : {}),
        ...(patch.place !== undefined ? { place: next.place } : {}),
        ...(patch.date !== undefined ? { eventDate: patch.date } : {}),
        ...(patch.time !== undefined ? { eventTime: patch.time } : {}),
        ...(patch.fee !== undefined ? { fee: next.fee === '' ? null : Number(next.fee) } : {}),
        ...(patch.settlementInfo !== undefined ? { settlementInfo: next.settlementInfo } : {}),
        ...(patch.rsvpDeadline !== undefined ? { rsvpDeadline: next.rsvpDeadline } : {}),
      };
    });
  };

  return (
    <>
      {!storageAvailable ? (
        <p role='status' className='caption-rg-12 text-brand-lime'>
          브라우저에 임시 저장할 수 없어요. 이 화면을 닫으면 입력 내용이 사라질 수 있어요.
        </p>
      ) : null}
      <EventForm
        mode='create'
        values={values}
        eventType={draft.eventType}
        disabled={!isRestored}
        onChange={handleChange}
        onBack={() => router.push(ROUTES.createType)}
        onSubmit={() => {
          const errors = getEventFormErrors(values, new Date());
          const error = Object.values(errors).find(Boolean);
          if (error) {
            showToast(error);
            return;
          }
          if (!draft.eventType) {
            router.push(ROUTES.createType);
            return;
          }
          router.push(ROUTES.createOption);
        }}
        photoAction={
          <EventPhotoAction
            hasPhoto={Boolean(photo || draft.photoUrl)}
            onSelect={(file) => {
              updateDraft({ photoKey: null, photoUrl: null });
              selectPhoto(file);
            }}
            disabled={!isRestored}
            onRemove={() => {
              selectPhoto(null);
              updateDraft({ photoKey: null, photoUrl: null });
            }}
          />
        }
      />
    </>
  );
};
