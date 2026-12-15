'use client';

import type { ComponentProps } from 'react';
import { useState } from 'react';

import { cn } from '@/shared/utils/cn';

import { BottomSheet } from '../bottom-sheet';
import { FooterButton } from '../footer';
import { DatePicker } from './DatePicker';
import { getDatePickerDates, hasSelectableDate } from './datePickerUtils';

interface DatePickerSheetProps extends Pick<
  ComponentProps<typeof DatePicker>,
  'value' | 'defaultMonth' | 'minDate' | 'maxDate' | 'disabled' | 'className'
> {
  id?: string;
  open: boolean;
  title: string;
  onClose: () => void;
  onChange: (date: string | null) => void;
  clearable?: boolean;
}

export const DatePickerSheet = ({
  id,
  open,
  title,
  value,
  defaultMonth,
  minDate,
  maxDate,
  disabled = false,
  clearable = false,
  className,
  onClose,
  onChange,
}: DatePickerSheetProps) => {
  const [calendarSession, setCalendarSession] = useState({ open, key: 0 });
  const [selectedDate, setSelectedDate] = useState(value);

  // 닫기·ESC·드래그는 임시 선택을 버리고, 다시 열 때 저장된 값으로 시작합니다.
  if (calendarSession.open !== open) {
    setCalendarSession({ open, key: calendarSession.key + (open ? 1 : 0) });
    if (open) setSelectedDate(value);
  }

  const dates = getDatePickerDates(selectedDate, defaultMonth, minDate, maxDate);
  const canConfirm =
    !disabled &&
    (selectedDate === null
      ? clearable
      : dates.value !== null && hasSelectableDate(dates.value, dates.minDate, dates.maxDate));
  const handleConfirm = () => {
    if (!canConfirm) return;
    onChange(selectedDate);
    onClose();
  };

  return (
    <BottomSheet
      id={id}
      open={open}
      onClose={onClose}
      title={title}
      className={cn('backdrop:bg-transparent', className)}
      contentClassName='pb-0'
      handleClassName='pb-[1rem]'
      footerClassName='pt-[0.5rem]'
      footer={
        <FooterButton type='button' disabled={!canConfirm} onClick={handleConfirm}>
          선택 완료
        </FooterButton>
      }
    >
      {/* 닫힘 애니메이션 중에도 본문 높이를 유지하고, 다시 열 때만 탐색 중인 월을 초기화합니다. */}
      <DatePicker
        key={calendarSession.key}
        variant='sheet'
        value={selectedDate}
        defaultMonth={defaultMonth}
        minDate={minDate}
        maxDate={maxDate}
        disabled={disabled}
        aria-label={title}
        onChange={(date) => setSelectedDate(clearable && date === selectedDate ? null : date)}
      />
    </BottomSheet>
  );
};
