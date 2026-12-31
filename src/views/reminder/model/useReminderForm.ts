'use client';

import { type FormEvent, type KeyboardEvent, useState } from 'react';

import type { EventReminder } from '@/entities/event';
import { type GaEventParams, trackEvent } from '@/shared/analytics';
import { useMinuteClock } from '@/shared/hooks/useMinuteClock';
import { useToast } from '@/shared/ui';

import {
  createReminderForm,
  getInvalidReminderFields,
  getReminderSubmission,
  hasReminderDay,
  REMINDER_REQUIRED_MESSAGE,
  type ReminderField,
  type ReminderFormValues,
} from './reminderForm';
import { REMINDER_KIND_META, type ReminderKind } from './reminderKind';

// 저장 결과를 폼에 알립니다. 저장하는 쪽은 화면을 떠난 뒤에는 부르지 않습니다.
export interface ReminderSaveCallbacks {
  onSuccess: () => void;
  onError: (error: unknown) => void;
}

interface UseReminderFormOptions {
  kind: ReminderKind;
  entryPoint: GaEventParams['save_reminder']['entry_point'];
  eventAt: string;
  initialReminder: EventReminder | null;
  disabled?: boolean;
  // 저장 요청 중 여부. 생성 후(4-2·1-3) 진입은 저장 mutation의 isPending을 받습니다.
  isPending?: boolean;
  onSave: (reminder: EventReminder, callbacks: ReminderSaveCallbacks) => void;
}

export const useReminderForm = ({
  kind,
  entryPoint,
  eventAt,
  initialReminder,
  onSave,
  disabled = false,
  isPending = false,
}: UseReminderFormOptions) => {
  const [values, setValues] = useState(() => createReminderForm(kind, eventAt, initialReminder));
  const { now } = useMinuteClock();
  const [hasSaveError, setHasSaveError] = useState(false);
  const [invalidFields, setInvalidFields] = useState<ReminderField[]>([]);
  const { showToast } = useToast();
  const { dayOptions, timeMessage } = REMINDER_KIND_META[kind];
  const isLocked = disabled || isPending;
  const handleChange = (patch: Partial<ReminderFormValues>) => {
    if (isLocked) return;
    setValues((previous) => ({ ...previous, ...patch }));
    setHasSaveError(false);
    setInvalidFields([]);
  };
  const handleTitleChange = (title: string) =>
    handleChange({ title: title.replace(/[\r\n]/g, '') });
  const handleTitleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.preventDefault();
  };
  // 입력 오류는 입력칸 표시와 토스트만 하고, 그 밖의 실패만 [다시 시도]로 바꿉니다.
  const handleSaveError = (error: unknown) => {
    const fields = getInvalidReminderFields(error);
    if (fields.length === 0) {
      setHasSaveError(true);
      return;
    }
    setInvalidFields(fields);
    showToast(fields.includes('reminderAt') ? timeMessage : REMINDER_REQUIRED_MESSAGE);
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLocked) return;
    setHasSaveError(false);
    setInvalidFields([]);
    const submission = getReminderSubmission(kind, values, eventAt, Date.now());
    if (submission.error) {
      showToast(submission.error === 'time' ? timeMessage : REMINDER_REQUIRED_MESSAGE);
      return;
    }
    onSave(submission.reminder, {
      // 생성 중(3-4·3-2B)은 초안 반영 후, 생성 후(4-2·1-3)는 저장 요청 성공 후에만 전송합니다.
      onSuccess: () =>
        trackEvent('save_reminder', {
          entry_point: entryPoint,
          days_before: submission.gaDays,
        }),
      onError: handleSaveError,
    });
  };
  return {
    values,
    dayOptions: dayOptions.map(({ offset, label }) => ({
      offset,
      label,
      disabled: isLocked || now === null || !hasReminderDay(eventAt, offset, now.getTime()),
    })),
    isPending,
    hasSaveError,
    invalidFields,
    isDisabled: isLocked,
    handleChange,
    handleTitleChange,
    handleTitleKeyDown,
    handleSubmit,
  };
};
