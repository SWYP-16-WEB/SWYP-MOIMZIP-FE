'use client';

import type { EventReminder } from '@/entities/event';
import { Footer, FooterButton, TextButton } from '@/shared/ui';

import type { ReminderTarget } from '../model/reminderTarget';
import { useExistingReminder } from '../model/useExistingReminder';
import { type ReminderSaveCallbacks, useReminderForm } from '../model/useReminderForm';
import { ReminderForm } from './ReminderForm';
import { ReminderLayout } from './ReminderLayout';

interface ExistingReminderEditorProps {
  eventAt: string;
  initialReminder: EventReminder | null;
  onSave: (value: EventReminder, callbacks: ReminderSaveCallbacks) => void;
  onBack: () => void;
  disabled: boolean;
  isSaving: boolean;
  isLoadError: boolean;
  isFetching: boolean;
  onRetry: () => void;
}

const ExistingReminderEditor = ({
  eventAt,
  initialReminder,
  onSave,
  onBack,
  disabled,
  isSaving,
  isLoadError,
  isFetching,
  onRetry,
}: ExistingReminderEditorProps) => {
  const form = useReminderForm({
    entryPoint: '4-2',
    disabled,
    isPending: isSaving,
    eventAt,
    initialReminder,
    onSave,
  });
  return (
    <ReminderLayout onBack={onBack} busy={form.isPending}>
      {isLoadError ? (
        <TextButton disabled={isFetching} onClick={onRetry} className='mt-[2rem] self-center'>
          다시 불러오기
        </TextButton>
      ) : null}
      <ReminderForm form={form} />
    </ReminderLayout>
  );
};

interface ExistingReminderViewProps {
  target: ReminderTarget;
}

export const ExistingReminderView = ({ target }: ExistingReminderViewProps) => {
  const reminder = useExistingReminder(target);
  // 기존 값이 있으면 재조회·재조회 실패에도 폼을 유지해 편집 중인 값을 보존합니다.
  if (reminder.eventAt !== undefined && reminder.reminder !== undefined)
    return (
      <ExistingReminderEditor
        eventAt={reminder.eventAt}
        initialReminder={reminder.reminder}
        onSave={reminder.handleSave}
        onBack={reminder.handleBack}
        disabled={reminder.isBlocked}
        isSaving={reminder.isSaving}
        isLoadError={reminder.isLoadError}
        isFetching={reminder.isFetching}
        onRetry={reminder.retry}
      />
    );
  return (
    <ReminderLayout onBack={reminder.handleBack} busy={reminder.isFetching}>
      <Footer
        className='mt-auto pt-[1.3rem]'
        data-state={reminder.isLoadError ? 'error' : 'loading'}
      >
        <FooterButton
          disabled={!reminder.isLoadError || reminder.isFetching}
          className={reminder.isLoadError ? 'border-text-error text-text-error' : undefined}
          onClick={reminder.retry}
        >
          {reminder.isLoadError ? '다시 불러오기' : '확인'}
        </FooterButton>
      </Footer>
    </ReminderLayout>
  );
};
