'use client';

import { CalendarIcon } from '@/shared/assets';
import { DatePickerSheet, IconButton, LineInput } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

import { getDateLabel } from '../model/eventForm';
import { EventFormField } from './EventFormField';

interface EventDateFieldProps {
  id: string;
  label: string;
  value: string | null;
  today: string;
  minDate: string;
  maxDate?: string;
  disabled?: boolean;
  required?: boolean;
  open: boolean;
  error?: string;
  invalid?: boolean;
  onToggle: () => void;
  onChange: (date: string | null) => void;
}

export const EventDateField = ({
  id,
  label,
  value,
  today,
  minDate,
  maxDate,
  disabled,
  required,
  open,
  error,
  invalid,
  onToggle,
  onChange,
}: EventDateFieldProps) => {
  return (
    <EventFormField id={id} label={label} required={required} error={error}>
      <div className='relative'>
        <LineInput
          id={id}
          value={getDateLabel(value)}
          readOnly
          required={required}
          disabled={disabled}
          placeholder='날짜를 입력해주세요.'
          role='button'
          aria-expanded={open}
          aria-controls={`${id}-calendar`}
          aria-haspopup='dialog'
          invalid={invalid ?? Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onClick={onToggle}
          onKeyDown={(event) => {
            if (!required && (event.key === 'Backspace' || event.key === 'Delete')) {
              event.preventDefault();
              onChange(null);
              return;
            }
            if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
              event.preventDefault();
              onToggle();
            }
          }}
          action={
            <IconButton
              aria-label={`${label} 캘린더 ${open ? '닫기' : '열기'}`}
              selected={Boolean(value) || open}
              className={cn(
                'text-text-white',
                value || open ? 'bg-bg-primary/60' : 'bg-brand-secondary',
              )}
              disabled={disabled}
              onClick={onToggle}
              icon={<CalendarIcon className='size-[2rem]' focusable='false' />}
            />
          }
          className='py-[0.15rem]'
        />
        <DatePickerSheet
          id={`${id}-calendar`}
          open={open}
          onClose={onToggle}
          title={`${label} 날짜 선택`}
          value={value}
          defaultMonth={value || minDate || today}
          minDate={minDate}
          maxDate={maxDate}
          disabled={disabled}
          clearable={!required}
          onChange={onChange}
        />
      </div>
    </EventFormField>
  );
};
