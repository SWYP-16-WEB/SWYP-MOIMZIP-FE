'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useAuth } from '@/entities/user';
import { type CreateEventDraft, useCreateEventDraft } from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';

import { type EventFormValues, getEventAt, getToday } from '../model/eventForm';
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
  const [today, setToday] = useState('');

  useEffect(() => {
    const updateToday = () => setToday(getToday());
    updateToday();
    // 작성 도중 자정이 지나거나 다른 탭에서 돌아와도 선택 가능 범위를 다시 계산합니다.
    window.addEventListener('focus', updateToday);
    const interval = window.setInterval(updateToday, 60000);
    return () => {
      window.removeEventListener('focus', updateToday);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (
      !isRestored ||
      draft.settlementInfo !== null ||
      auth.status !== 'member' ||
      !auth.user.settlementInfo
    )
      return;
    // 복원된 초안과 사용자가 직접 비운 문자열은 회원 정보로 덮어쓰지 않습니다.
    updateDraft({ settlementInfo: auth.user.settlementInfo });
  }, [auth, draft.settlementInfo, isRestored, updateDraft]);

  const values = getFormValues(draft);

  const handleChange = (patch: Partial<EventFormValues>) => {
    updateDraft((current) => {
      const next = { ...getFormValues(current), ...patch };
      return {
        ...(patch.title !== undefined ? { title: next.title } : {}),
        ...(patch.place !== undefined ? { place: next.place } : {}),
        ...(patch.date !== undefined || patch.time !== undefined
          ? {
              eventDate: next.date,
              eventTime: next.time,
              eventAt: getEventAt(next.date, next.time),
            }
          : {}),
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
        today={today}
        disabled={!isRestored || !today}
        onChange={handleChange}
        onBack={() => router.push(ROUTES.createType)}
        onSubmit={() => {
          if (!draft.eventType) {
            router.push(ROUTES.createType);
            return;
          }
          router.push(ROUTES.createOption);
        }}
        photoAction={
          <EventPhotoAction
            savedPhotoUrl={draft.photoUrl}
            disabled={!isRestored}
            onRemove={() => updateDraft({ photoKey: null, photoUrl: null })}
          />
        }
      />
    </>
  );
};
