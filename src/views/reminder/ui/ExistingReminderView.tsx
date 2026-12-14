'use client';

import type { EventReminder } from '@/entities/event';
import { Footer, FooterButton } from '@/shared/ui';

import type { ReminderTarget } from '../model/reminderTarget';
import { useExistingReminder } from '../model/useExistingReminder';
import { useReminderForm } from '../model/useReminderForm';
import { ReminderForm } from './ReminderForm';
import { ReminderLayout } from './ReminderLayout';

interface ExistingReminderEditorProps {
  eventAt: string;
  initialReminder: EventReminder | null;
  onSave: (value: EventReminder) => Promise<EventReminder>;
  onBack: () => void;
}

const ExistingReminderEditor = ({
  eventAt,
  initialReminder,
  onSave,
  onBack,
}: ExistingReminderEditorProps) => {
  const form = useReminderForm({
    entryPoint: '4-2',
    eventAt,
    initialReminder,
    onSave: async (value) => {
      await onSave(value);
    },
  });
  return (
    <ReminderLayout onBack={onBack} busy={form.isPending}>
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
