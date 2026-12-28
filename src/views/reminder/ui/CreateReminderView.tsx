'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import type { EventReminder } from '@/entities/event';
import { getCreateEventReturnPath, useCreateEventDraft } from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';

import type { ReminderSaveCallbacks } from '../model/useReminderForm';
import { CreateReminderEditor } from './CreateReminderEditor';
import { ReminderLayout } from './ReminderLayout';

export const CreateReminderView = () => {
  const { draft, isRestored, updateDraft } = useCreateEventDraft();
  const router = useRouter();
  const searchParams = useSearchParams();
  const backHref = getCreateEventReturnPath(ROUTES.createPreview, searchParams.get('from'));
  const eventAt = draft.eventAt;
  const ready =
    isRestored &&
    Boolean(draft.eventType) &&
    eventAt !== null &&
    Number.isFinite(Date.parse(eventAt));
  useEffect(() => {
    if (isRestored && !ready)
      router.replace(draft.eventType ? ROUTES.createInfo : ROUTES.createType);
  }, [isRestored, ready, draft.eventType, router]);
  const handleBack = () => router.push(backHref);
  const handleSave = (reminder: EventReminder, { onSuccess }: ReminderSaveCallbacks) => {
    // 생성 전에는 예약 API-14를 호출하지 않고, 최종 API-01에 포함할 초안만 갱신합니다.
    updateDraft({ reminder });
    onSuccess();
    handleBack();
  };
  if (!ready) return <ReminderLayout kind='guest' onBack={handleBack} busy />;
  const initialReminder = draft.reminder?.reminderAt
    ? { ...draft.reminder, reminderAt: draft.reminder.reminderAt }
    : null;
  return (
    <CreateReminderEditor
      kind='guest'
      entryPoint='3-4'
      eventAt={eventAt}
      initialReminder={initialReminder}
      onSave={handleSave}
      onBack={handleBack}
    />
  );
};
