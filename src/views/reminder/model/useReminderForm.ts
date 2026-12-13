'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';

import type { EventReminder } from '@/entities/event';
import { useToast } from '@/shared/ui';

import {
  createReminderForm,
  getReminderSubmission,
  REMINDER_MESSAGES,
  type ReminderFormValues,
} from './reminderForm';

interface UseReminderFormOptions {
  eventAt: string;
  initialReminder: EventReminder | null;
  onSave: (reminder: EventReminder) => void | Promise<void>;
}
export const useReminderForm = ({ eventAt, initialReminder, onSave }: UseReminderFormOptions) => {
  const [values, setValues] = useState(() => createReminderForm(eventAt, initialReminder));
  const [now, setNow] = useState<number | null>(null);
  const [isPending, setIsPending] = useState(false);
  const pending = useRef(false);
  const active = useRef(false);
  const { showToast } = useToast();
  useEffect(() => {
    active.current = true;
    let timer: number;
    const update = () => {
      window.clearTimeout(timer);
      const time = Date.now();
      setNow(time);
      timer = window.setTimeout(update, 60_000 - (time % 60_000));
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') update();
    };
    update();
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      active.current = false;
      window.clearTimeout(timer);
      window.removeEventListener('focus', update);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);
  const handleChange = (patch: Partial<ReminderFormValues>) => {
    if (!pending.current) setValues((previous) => ({ ...previous, ...patch }));
  };
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending.current) return;
    const submission = getReminderSubmission(values, eventAt, Date.now());
    if (submission.error) {
      showToast(REMINDER_MESSAGES[submission.error]);
      return;
    }
    pending.current = true;
    setIsPending(true);
    try {
      await onSave(submission.reminder);
    } catch {
      /* 명세에 없는 실패 문구는 추가하지 않고 입력값과 재시도 동작을 유지합니다. */
    } finally {
      pending.current = false;
      if (active.current) setIsPending(false);
    }
  };
  return { values, now, isPending, handleChange, handleSubmit };
};
