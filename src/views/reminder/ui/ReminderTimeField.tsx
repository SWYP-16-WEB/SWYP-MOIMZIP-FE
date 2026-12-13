import { Dropdown, MINUTE_OPTIONS } from '@/shared/ui';

import { REMINDER_HOURS, type ReminderFormValues } from '../model/reminderForm';
import { ReminderChoiceButton } from './ReminderChoiceButton';
import { ReminderSection } from './ReminderSection';

type ReminderTimeValues = Pick<ReminderFormValues, 'meridiem' | 'hour' | 'minute'>;
interface ReminderTimeFieldProps {
  values: ReminderTimeValues;
  disabled: boolean;
  onChange: (patch: Partial<ReminderTimeValues>) => void;
}

export const ReminderTimeField = ({ values, disabled, onChange }: ReminderTimeFieldProps) => (
  <ReminderSection title='몇 시에 보낼까요?' className='pb-[2rem]'>
    <div className='mt-[1.9rem] flex items-start gap-[1rem]'>
      <div role='group' aria-label='오전·오후' className='flex shrink-0 flex-col gap-[0.9rem]'>
        {(['AM', 'PM'] as const).map((meridiem) => (
          <ReminderChoiceButton
            key={meridiem}
            selected={values.meridiem === meridiem}
            disabled={disabled}
            onClick={() => onChange({ meridiem })}
          >
            {meridiem === 'AM' ? '오전' : '오후'}
          </ReminderChoiceButton>
        ))}
      </div>
      <Dropdown
        aria-label='시'
        options={REMINDER_HOURS}
        value={values.hour}
        placeholder='0시'
        onChange={(hour) => onChange({ hour })}
        disabled={disabled}
        className='w-auto max-w-[12.6rem] min-w-0 flex-1'
      />
      <Dropdown
        aria-label='분'
        options={MINUTE_OPTIONS}
        value={values.minute}
        onChange={(minute) => onChange({ minute })}
        disabled={disabled}
        className='w-auto max-w-[12.6rem] min-w-0 flex-1'
      />
    </div>
  </ReminderSection>
);
