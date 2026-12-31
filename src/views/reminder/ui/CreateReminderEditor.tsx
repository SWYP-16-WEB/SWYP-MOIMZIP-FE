'use client';

import { useRouter } from 'next/navigation';

import type { EventReminder } from '@/entities/event';
import type { GaEventParams } from '@/shared/analytics';

import type { ReminderKind } from '../model/reminderKind';
import { type ReminderSaveCallbacks, useReminderForm } from '../model/useReminderForm';
import { ReminderForm } from './ReminderForm';
import { ReminderLayout } from './ReminderLayout';

interface CreateReminderEditorProps {
  kind: ReminderKind;
  entryPoint: GaEventParams['save_reminder']['entry_point'];
  eventAt: string;
  initialReminder: EventReminder | null;
  onSave: (value: EventReminder, callbacks: ReminderSaveCallbacks) => void;
  onBack: () => void;
}

const CreateReminderFormView = ({ onBack, ...options }: CreateReminderEditorProps) => {
  const form = useReminderForm(options);
  return (
    <ReminderLayout kind={options.kind} onBack={onBack} busy={form.isPending}>
      <ReminderForm form={form} />
    </ReminderLayout>
  );
};

// cacheComponents가 떠난 화면의 state를 보존하므로, 새로 들어올 때마다 폼을 다시 만들어 취소한 입력값 대신 저장된 값을 보여 줍니다.
export const CreateReminderEditor = (props: CreateReminderEditorProps) => {
  const router = useRouter();
  return <CreateReminderFormView key={router.bfcacheId} {...props} />;
};
