import { cn } from '@/shared/utils/cn';

import { TextButton } from '../button';
import { Dropdown, HOUR_OPTIONS, MINUTE_OPTIONS } from '../dropdown';
import type { TimePickerValue } from './timePickerUtils';

const MERIDIEM_OPTIONS = [
  { value: 'AM', label: '오전' },
  { value: 'PM', label: '오후' },
] as const;

interface TimePickerProps {
  value: TimePickerValue;
  onChange: (patch: Partial<TimePickerValue>) => void;
  disabled?: boolean;
  className?: string;
  // 바텀시트처럼 높이가 정해진 곳에서 펼친 목록의 최대 높이를 정할 때 씁니다.
  listClassName?: string;
}

// 오전·오후 버튼과 시·분 드롭다운 묶음 (3-2 시간 바텀시트, 2-3 발송 시각)
export const TimePicker = ({
  value,
  onChange,
  disabled = false,
  className,
  listClassName,
}: TimePickerProps) => (
  <div className={cn('flex items-start gap-[1rem]', className)}>
    <div role='group' aria-label='오전·오후' className='flex shrink-0 flex-col gap-[0.9rem]'>
      {MERIDIEM_OPTIONS.map((option) => (
        <TextButton
          key={option.value}
          aria-pressed={value.meridiem === option.value}
          disabled={disabled}
          onClick={() => onChange({ meridiem: option.value })}
          className={cn(value.meridiem !== option.value && 'bg-brand-primary/15 text-text-white')}
        >
          {option.label}
        </TextButton>
      ))}
    </div>
    <Dropdown
      aria-label='시'
      options={HOUR_OPTIONS}
      value={value.hour}
      placeholder='0시'
      onChange={(hour) => onChange({ hour })}
      disabled={disabled}
      className='w-auto max-w-[12.6rem] min-w-0 flex-1'
      listClassName={listClassName}
    />
    <Dropdown
      aria-label='분'
      options={MINUTE_OPTIONS}
      value={value.minute}
      onChange={(minute) => onChange({ minute })}
      disabled={disabled}
      className='w-auto max-w-[12.6rem] min-w-0 flex-1'
      listClassName={listClassName}
    />
  </div>
);
