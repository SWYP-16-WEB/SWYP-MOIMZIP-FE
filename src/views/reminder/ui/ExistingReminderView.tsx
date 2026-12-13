'use client';

import { MOCK_EVENT_RSVPS } from '@/entities/response';
import { Footer, FooterButton } from '@/shared/ui';

import { type ReminderTarget, useExistingReminder } from '../model/useExistingReminder';
import { ReminderForm } from './ReminderForm';
import { ReminderLayout } from './ReminderLayout';

interface ExistingReminderViewProps {
  target: ReminderTarget;
}
export const ExistingReminderView = ({ target }: ExistingReminderViewProps) => {
  // 행사 정보는 4-2와 같은 목업을 사용하고 API-14 응답에는 명세의 세 필드만 둡니다.
  const eventAt = MOCK_EVENT_RSVPS.eventAt;
  const reminder = useExistingReminder(target, eventAt);
  if (reminder.isPending || reminder.isFetching || reminder.isError)
    return (
      <ReminderLayout onBack={reminder.handleBack} busy={reminder.isFetching}>
        <Footer className='pt-[1.3rem]'>
          <FooterButton disabled={reminder.isFetching} onClick={() => void reminder.refetch()}>
            확인
          </FooterButton>
        </Footer>
      </ReminderLayout>
    );
  return (
    <ReminderForm
      eventAt={eventAt}
      initialReminder={reminder.data}
      onSave={async (value) => {
        await reminder.handleSave(value);
      }}
      onBack={reminder.handleBack}
    />
  );
};
