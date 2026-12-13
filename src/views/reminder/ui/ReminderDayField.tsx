import { ReminderChoiceButton } from './ReminderChoiceButton';
import { ReminderSection } from './ReminderSection';

interface ReminderDayFieldProps {
  options: { days: number; disabled: boolean }[];
  value: number | null;
  onChange: (days: number) => void;
}

export const ReminderDayField = ({ options, value, onChange }: ReminderDayFieldProps) => (
  <ReminderSection title='언제 보낼까요?'>
    <div role='group' aria-label='발송일' className='mt-[1.9rem] flex flex-wrap gap-[1rem]'>
      {options.map(({ days, disabled }) => (
        <ReminderChoiceButton
          key={days}
          selected={value === days}
          disabled={disabled}
          onClick={() => onChange(days)}
        >
          {days === 0 ? '당일' : `${days}일 전`}
        </ReminderChoiceButton>
      ))}
    </div>
  </ReminderSection>
);
