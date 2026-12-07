'use client';

import { useEffect, useRef } from 'react';

import { CalendarIcon } from '@/shared/assets';
import { DatePicker, IconButton, LineInput, TextButton } from '@/shared/ui';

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
  onToggle,
  onChange,
}: EventDateFieldProps) => {
  const calendarRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    // 내지 안에서 캘린더 전체를 올려 하단 고정 버튼과 봉투 앞면에 가리지 않게 합니다.
    calendarRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [open]);

  const handleSelect = (date: string | null) => {
    onChange(date);
    inputRef.current?.focus({ preventScroll: true });
  };

  return (
    <EventFormField id={id} label={label} required={required} error={error}>
      <div className='relative'>
        <LineInput
          id={id}
          ref={inputRef}
          value={getDateLabel(value)}
          readOnly
          required={required}
          disabled={disabled}
          placeholder='날짜를 입력해주세요.'
          role='button'
          aria-expanded={open}
          aria-controls={`${id}-calendar`}
          aria-haspopup='grid'
          invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onClick={onToggle}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
              event.preventDefault();
              onToggle();
            }
          }}
          action={
            <IconButton
              aria-label={`${label} 캘린더 ${open ? '닫기' : '열기'}`}
              selected={Boolean(value) || open}
              disabled={disabled}
              onClick={onToggle}
              icon={<CalendarIcon className='size-[2rem]' focusable='false' />}
            />
          }
          className='py-[0.15rem]'
        />
        {open ? (
          <div
            ref={calendarRef}
            id={`${id}-calendar`}
            className='absolute inset-x-0 top-full z-30 mt-[0.2rem] scroll-mb-[17rem]'
            onKeyDown={(event) => {
              if (event.key !== 'Escape') return;
              event.stopPropagation();
              onToggle();
              inputRef.current?.focus({ preventScroll: true });
            }}
          >
            <DatePicker
              value={value}
              defaultMonth={value || minDate || today}
              minDate={minDate}
              maxDate={maxDate}
              onChange={handleSelect}
              aria-label={`${label} 날짜 선택`}
              className='w-full'
            />
            {!required && value ? (
              <TextButton onClick={() => handleSelect(null)} className='mt-[0.5rem]'>
                선택 해제
              </TextButton>
            ) : null}
          </div>
        ) : null}
      </div>
    </EventFormField>
  );
};
