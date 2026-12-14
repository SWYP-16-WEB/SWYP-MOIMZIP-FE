'use client';

import type { EventReminder } from '@/entities/event';
import { MOCK_EVENT_RSVPS } from '@/entities/response';
import { Footer, FooterButton } from '@/shared/ui';

import { type ReminderTarget, useExistingReminder } from '../model/useExistingReminder';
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
  // 행사 정보는 4-2와 같은 목업을 사용하고 API-14 응답에는 명세의 세 필드만 둡니다.
  const eventAt = MOCK_EVENT_RSVPS.eventAt;
  const reminder = useExistingReminder(target, eventAt);
  // 기존 값이 있으면 재조회·재조회 실패에도 폼을 유지해 편집 중인 값을 보존합니다.
  if (reminder.data !== undefined)
    return (
      <ExistingReminderEditor
        eventAt={eventAt}
        initialReminder={reminder.data}
        onSave={reminder.handleSave}
        onBack={reminder.handleBack}
      />
    );
  return (
    <ReminderLayout onBack={reminder.handleBack} busy={reminder.isFetching}>
      <Footer className='mt-auto pt-[1.3rem]' data-state={reminder.isError ? 'error' : 'loading'}>
        <FooterButton
          disabled={reminder.isPending || reminder.isFetching}
          className={reminder.isError ? 'border-text-error text-text-error' : undefined}
          onClick={() => void reminder.refetch()}
        >
          {reminder.isError ? '다시 불러오기' : '확인'}
        </FooterButton>
      </Footer>
    </ReminderLayout>
  );
};
