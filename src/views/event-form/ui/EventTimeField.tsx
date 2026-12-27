'use client';

import { LineInput, TimePickerSheet } from '@/shared/ui';

import { getTimeLabel, getTimeValue } from '../model/eventForm';
import { EventFormField } from './EventFormField';

interface EventTimeFieldProps {
  id: string;
  value: string;
  disabled?: boolean;
  open: boolean;
  error?: string;
  invalid?: boolean;
  onToggle: () => void;
  onChange: (time: string) => void;
}

export const EventTimeField = ({
  id,
  value,
  disabled,
  open,
  error,
  invalid,
  onToggle,
  onChange,
}: EventTimeFieldProps) => (
  <EventFormField id={id} label='시간' required error={error}>
    <LineInput
      id={id}
      value={getTimeLabel(value)}
      readOnly
      required
      disabled={disabled}
      placeholder='예) 18시 30분'
      className='py-[0.45rem]'
      role='button'
      aria-expanded={open}
      aria-controls={`${id}-picker`}
      aria-haspopup='dialog'
      invalid={invalid}
      aria-describedby={error ? `${id}-error` : undefined}
      onClick={onToggle}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
          event.preventDefault();
          onToggle();
        }
      }}
    />
    <TimePickerSheet
      id={`${id}-picker`}
      open={open}
      onClose={onToggle}
      title='시간을 선택해주세요'
      value={getTimeValue(value)}
      onChange={onChange}
    />
  </EventFormField>
);
