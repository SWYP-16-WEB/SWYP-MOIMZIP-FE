'use client';

import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react';

import type { EventReminder } from '@/entities/event';
import { type GaEventParams, trackEvent } from '@/shared/analytics';
import { isApiError } from '@/shared/api/apiError';
import { useMinuteClock } from '@/shared/hooks/useMinuteClock';
import { useToast } from '@/shared/ui';

import {
  createReminderForm,
  getReminderSubmission,
  hasReminderDay,
  REMINDER_DAYS,
  REMINDER_MESSAGES,
  type ReminderFormValues,
} from './reminderForm';

interface UseReminderFormOptions {
  entryPoint: GaEventParams['save_reminder']['entry_point'];
  eventAt: string;
  initialReminder: EventReminder | null;
  disabled?: boolean;
  onSave: (reminder: EventReminder) => void | Promise<void>;
}

export const useReminderForm = ({
  entryPoint,
  eventAt,
  initialReminder,
  onSave,
  disabled = false,
}: UseReminderFormOptions) => {
  const [values, setValues] = useState(() => createReminderForm(eventAt, initialReminder));
  const { now } = useMinuteClock();
  const [isPending, setIsPending] = useState(false);
  const [hasSaveError, setHasSaveError] = useState(false);
  const [invalidFields, setInvalidFields] = useState<string[]>([]);
  const pending = useRef(false);
  const active = useRef(false);
  const { showToast } = useToast();
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  const handleChange = (patch: Partial<ReminderFormValues>) => {
    if (pending.current || disabled) return;
    setValues((previous) => ({ ...previous, ...patch }));
    setHasSaveError(false);
    setInvalidFields([]);
  };
  const handleTitleChange = (title: string) =>
    handleChange({ title: title.replace(/[\r\n]/g, '') });
  const handleTitleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.preventDefault();
  };
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending.current || disabled) return;
    setHasSaveError(false);
    setInvalidFields([]);
    const submission = getReminderSubmission(values, eventAt, Date.now());
    if (submission.error) {
      showToast(REMINDER_MESSAGES[submission.error]);
      return;
    }
    pending.current = true;
    setIsPending(true);
    try {
      await onSave(submission.reminder);
      // 3-4는 초안 반영 후, 4-2는 저장 요청 성공 후에만 전송합니다.
      trackEvent('save_reminder', {
        entry_point: entryPoint,
        days_before: submission.daysBefore,
      });
    } catch (error) {
      if (active.current) {
        setHasSaveError(true);
        if (isApiError(error) && error.code === 'VALIDATION_FAILED') {
          const fields = error.errors.map(({ field }) => field);
          setInvalidFields(fields);
          if (fields.includes('reminderAt')) showToast(REMINDER_MESSAGES.time);
          else if (fields.includes('title') || fields.includes('message'))
            showToast(REMINDER_MESSAGES.required);
        }
      }
    } finally {
      pending.current = false;
      if (active.current) setIsPending(false);
    }
  };
  const dayOptions = REMINDER_DAYS.map((days) => ({
    days,
    disabled:
      disabled || isPending || now === null || !hasReminderDay(eventAt, days, now.getTime()),
  }));
  return {
    values,
    dayOptions,
    isPending,
    hasSaveError,
    invalidFields,
    isDisabled: disabled || isPending,
    handleChange,
    handleTitleChange,
    handleTitleKeyDown,
    handleSubmit,
  };
};
