'use client';

import { useEffect, useRef } from 'react';

import { CalendarIcon } from '@/shared/assets';
import { DatePicker, IconButton, LineInput } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

import { getDateLabel } from '../model/eventForm';
import { EventFormField } from './EventFormField';
import { CALENDAR_FOOTER_SCROLL_MARGIN } from './footerScrollMargin';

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
  const calendarRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    // 열린 캘린더 전체가 하단 고정 버튼 위에 보이도록 페이지를 스크롤합니다. (봉투 앞면과 겹치지 않는 여백은 EventForm이 둡니다)
    calendarRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [open]);

  const handleSelect = (date: string | null) => {
    // 선택 항목은 같은 날짜를 다시 누르면 해제할 수 있습니다.
    onChange(!required && date === value ? null : date);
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
              className='bg-brand-secondary text-text-white'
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
            className={cn(
              'absolute inset-x-0 top-full z-30 mt-[0.2rem]',
              CALENDAR_FOOTER_SCROLL_MARGIN,
            )}
            onKeyDown={(event) => {
              if (event.key !== 'Escape') return;
              event.stopPropagation();
              onToggle();
              inputRef.current?.focus({ preventScroll: true });
            }}
          >
            <DatePicker
              disabled={disabled}
              value={value}
              defaultMonth={value || minDate || today}
              minDate={minDate}
              maxDate={maxDate}
              onChange={handleSelect}
              aria-label={`${label} 날짜 선택`}
              className='w-full'
            />
          </div>
        ) : null}
      </div>
    </EventFormField>
  );
};
