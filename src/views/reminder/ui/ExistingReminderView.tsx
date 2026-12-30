'use client';

import { useRouter } from 'next/navigation';

import type { EventReminder } from '@/entities/event';
import type { GaEventParams } from '@/shared/analytics';
import { Footer, FooterButton, TextButton } from '@/shared/ui';

import type { ReminderKind } from '../model/reminderKind';
import type { ReminderTarget } from '../model/reminderTarget';
import { useExistingReminder } from '../model/useExistingReminder';
import { type ReminderSaveCallbacks, useReminderForm } from '../model/useReminderForm';
import { ReminderForm } from './ReminderForm';
import { ReminderLayout } from './ReminderLayout';

interface ExistingReminderEditorProps {
  kind: ReminderKind;
  entryPoint: GaEventParams['save_reminder']['entry_point'];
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
  kind,
  entryPoint,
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
    kind,
    entryPoint,
    disabled,
    isPending: isSaving,
    eventAt,
    initialReminder,
    onSave,
  });
  return (
    <ReminderLayout kind={kind} onBack={onBack} busy={form.isPending}>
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

const ExistingReminderContent = ({ target }: ExistingReminderViewProps) => {
  const reminder = useExistingReminder(target);
  // 기존 값이 있으면 재조회·재조회 실패에도 폼을 유지해 편집 중인 값을 보존합니다.
  if (reminder.eventAt !== undefined && reminder.reminder !== undefined)
    return (
      <ExistingReminderEditor
        kind={reminder.kind}
        entryPoint={reminder.entryPoint}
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
    <ReminderLayout kind={reminder.kind} onBack={reminder.handleBack} busy={reminder.isFetching}>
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

// cacheComponents가 떠난 화면의 state를 보존하므로, 새로 들어올 때마다 화면을 다시 만들어
// 취소한 입력값이나 이전 저장 실패로 잠긴 상태가 남지 않게 합니다.
export const ExistingReminderView = ({ target }: ExistingReminderViewProps) => {
  const router = useRouter();
  return <ExistingReminderContent key={router.bfcacheId} target={target} />;
};
