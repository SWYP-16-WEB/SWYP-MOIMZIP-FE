import { ReminderChoiceButton } from './ReminderChoiceButton';
import { ReminderSection } from './ReminderSection';

interface ReminderDayFieldProps {
  options: { offset: number; label: string; disabled: boolean }[];
  value: number | null;
  onChange: (offset: number) => void;
}

export const ReminderDayField = ({ options, value, onChange }: ReminderDayFieldProps) => (
  <ReminderSection title='언제 보낼까요?'>
    <div role='group' aria-label='발송일' className='mt-[1.9rem] flex flex-wrap gap-[1rem]'>
      {options.map(({ offset, label, disabled }) => (
        <ReminderChoiceButton
          key={offset}
          selected={value === offset}
          disabled={disabled}
          onClick={() => onChange(offset)}
        >
          {label}
        </ReminderChoiceButton>
      ))}
    </div>
  </ReminderSection>
);
