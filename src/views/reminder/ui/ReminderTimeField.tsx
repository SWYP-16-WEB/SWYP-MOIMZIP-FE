import { TimePicker, type TimePickerValue } from '@/shared/ui';

import { ReminderSection } from './ReminderSection';

interface ReminderTimeFieldProps {
  values: TimePickerValue;
  disabled: boolean;
  onChange: (patch: Partial<TimePickerValue>) => void;
}

export const ReminderTimeField = ({ values, disabled, onChange }: ReminderTimeFieldProps) => (
  <ReminderSection title='몇 시에 보낼까요?' className='pb-[2rem]'>
    <TimePicker value={values} disabled={disabled} onChange={onChange} className='mt-[1.9rem]' />
  </ReminderSection>
);
