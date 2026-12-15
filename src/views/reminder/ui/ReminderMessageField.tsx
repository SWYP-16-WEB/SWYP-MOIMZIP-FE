import type { KeyboardEventHandler } from 'react';

import { TextFieldInput } from '@/shared/ui';

import { REMINDER_LIMITS, type ReminderField } from '../model/reminderForm';
import { ReminderSection } from './ReminderSection';

interface ReminderMessageFieldProps {
  title: string;
  message: string;
  disabled: boolean;
  invalidFields?: ReminderField[];
  onTitleChange: (title: string) => void;
  onTitleKeyDown: KeyboardEventHandler<HTMLTextAreaElement>;
  onMessageChange: (message: string) => void;
}

export const ReminderMessageField = ({
  title,
  message,
  disabled,
  invalidFields = [],
  onTitleChange,
  onTitleKeyDown,
  onMessageChange,
}: ReminderMessageFieldProps) => (
  <ReminderSection title='보낼 문구' className='min-h-[19.1rem] pb-[1.4rem]'>
    <div className='mt-[1rem] flex flex-col gap-[0.9rem]'>
      <TextFieldInput
        required
        aria-label='리마인드 제목'
        invalid={invalidFields.includes('title')}
        placeholder='제목을 입력해주세요.'
        value={title}
        maxLength={REMINDER_LIMITS.title}
        maxRows={1}
        disabled={disabled}
        onKeyDown={onTitleKeyDown}
        onChange={(event) => onTitleChange(event.target.value)}
      />
      <TextFieldInput
        required
        aria-label='리마인드 내용'
        invalid={invalidFields.includes('message')}
        placeholder='내용을 입력해주세요.'
        value={message}
        maxLength={REMINDER_LIMITS.message}
        maxRows={3}
        disabled={disabled}
        onChange={(event) => onMessageChange(event.target.value)}
      />
    </div>
  </ReminderSection>
);
