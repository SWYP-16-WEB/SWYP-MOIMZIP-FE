'use client';

import type { ComponentPropsWithRef } from 'react';

import { BackIcon, NextIcon } from '@/shared/assets';
import { cn } from '@/shared/utils/cn';

import { IconButton } from '../button';
import * as datePickerUtils from './datePickerUtils';
import { useDatePicker } from './useDatePicker';

// Figma의 GLASS 굴절 효과는 배경 블러와 안쪽 하이라이트로 근사한다.
const GLASS_CLASS_NAME = 'inset-ring-[0.05rem] inset-ring-text-white/15';

interface DatePickerProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'onChange' | 'defaultValue' | 'children'
> {
  // 모든 날짜는 시간대가 없는 YYYY-MM-DD 형식으로 전달한다.
  value: string | null;
  onChange: (date: string) => void;
  // 최초 선택값이 없을 때 사용할 월을 명시하여 서버·브라우저의 초기 출력을 맞춘다.
  defaultMonth: string;
  minDate?: string;
  maxDate?: string;
  disabled?: boolean;
  variant?: 'inline' | 'sheet';
}

export const DatePicker = ({
  value: valueString,
  onChange,
  defaultMonth,
  minDate: minDateString,
  maxDate: maxDateString,
  disabled = false,
  variant = 'inline',
  className,
  'aria-label': ariaLabel = '날짜 선택',
  ...props
}: DatePickerProps) => {
  const {
    month,
    weeks,
    getDateState,
    headingId,
    hasPreviousMonth,
    hasNextMonth,
    setFocusedDate,
    handleMonthChange,
    handleDateKeyDown,
    setDateButton,
  } = useDatePicker({
    value: valueString,
    defaultMonth,
    minDate: minDateString,
    maxDate: maxDateString,
    disabled,
  });

  const isSheet = variant === 'sheet';
  const navigationClassName = cn(
    GLASS_CLASS_NAME,
    isSheet
      ? 'size-[3.5rem] bg-text-white/15 inset-ring-text-white/50'
      : 'size-[2rem] bg-bg-primary/40 backdrop-blur-[0.4rem]',
  );

  return (
    <div
      {...props}
      role={props.role ?? 'group'}
      aria-label={ariaLabel}
      className={cn(
        'max-w-full text-text-white',
        isSheet
          ? 'w-full'
          : cn(
              GLASS_CLASS_NAME,
              'w-[24.3rem] rounded-[0.8rem] bg-bg-primary/40 px-[0.9rem] pt-[1rem] pb-[0.6rem] shadow-[inset_0_0_0.6rem_var(--color-calendar-shadow)] backdrop-blur-[0.7rem]',
            ),
        className,
      )}
    >
      <div
        className={cn(
          'flex items-start justify-between',
          isSheet ? 'mb-[0.6rem] h-[3.5rem] px-[0.7rem]' : 'mb-[1rem] h-[2.1rem] pr-[0.6rem]',
        )}
      >
        <span
          id={headingId}
          aria-live='polite'
          aria-atomic='true'
          className={cn(
            GLASS_CLASS_NAME,
            isSheet
              ? 'flex h-[3.5rem] items-center rounded-[2rem] bg-text-white/15 px-[1.3rem] body-md-16 font-normal inset-ring-text-white/50'
              : 'rounded-[1.2rem] bg-bg-primary/40 px-[0.8rem] py-[0.3rem] caption-rg-10 backdrop-blur-[0.4rem]',
          )}
        >
          <span className='sr-only'>{ariaLabel} </span>
          {datePickerUtils.getMonthLabel(month)}
        </span>
        <div className={cn('flex', isSheet ? 'gap-[1.5rem]' : 'gap-[1.2rem]')}>
          <IconButton
            aria-label='이전 달'
            disabled={disabled || !hasPreviousMonth}
            onClick={() => handleMonthChange(-1)}
            icon={
              <BackIcon className={isSheet ? 'size-[3.2rem]' : 'size-[2rem]'} focusable='false' />
            }
            className={navigationClassName}
          />
          <IconButton
            aria-label='다음 달'
            disabled={disabled || !hasNextMonth}
            onClick={() => handleMonthChange(1)}
            icon={
              <NextIcon className={isSheet ? 'size-[3.2rem]' : 'size-[2rem]'} focusable='false' />
            }
            className={navigationClassName}
          />
        </div>
      </div>
      <table
        role='grid'
        aria-labelledby={headingId}
        className={cn(
          'table-fixed border-collapse',
          isSheet ? 'w-full' : 'ml-[0.1rem] w-[calc(100%-0.1rem)]',
        )}
      >
        <thead>
          <tr>
            {datePickerUtils.WEEKDAY_LABELS.map((label, weekday) => (
              <th
                key={label}
                scope='col'
                aria-label={`${datePickerUtils.WEEKDAYS[weekday]}요일`}
                className={cn(
                  'p-0 text-center',
                  isSheet
                    ? 'h-[3.3rem] caption-sb-12 text-text-white'
                    : 'h-[2.2rem] caption-md-8 text-text-white/70',
                )}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map(({ key, days }) => (
            <tr key={key}>
              {days.map(({ key: dateKey, date }) => {
                const dateState = date ? getDateState(date) : null;
                return (
                  <td
                    key={dateKey}
                    aria-selected={dateState?.isSelected}
                    aria-disabled={dateState?.isDisabled}
                    className={cn(
                      'p-0 text-center align-middle',
                      isSheet ? 'h-[3.5rem]' : 'h-[2.8rem]',
                    )}
                  >
                    {date ? (
                      <button
                        ref={(element) => setDateButton(dateKey, element)}
                        type='button'
                        tabIndex={dateState?.tabIndex}
                        aria-label={datePickerUtils.getDateLabel(date)}
                        disabled={dateState?.isDisabled}
                        onFocus={() => setFocusedDate(date)}
                        onClick={() => onChange(datePickerUtils.getDateKey(date))}
                        onKeyDown={(event) => handleDateKeyDown(event, date)}
                        className='group/date flex w-full cursor-pointer items-center justify-center rounded-full focus-visible:outline-none disabled:cursor-not-allowed'
                      >
                        <span
                          className={cn(
                            'flex items-center justify-center rounded-full',
                            isSheet ? 'size-[3.5rem] body-sb-16' : 'size-[2rem] caption-rg-12',
                            dateState?.isSelected
                              ? isSheet
                                ? 'bg-bg-primary/15 text-text-white group-disabled/date:text-text-white/50'
                                : 'bg-text-white text-bg-primary group-disabled/date:text-bg-primary/50'
                              : 'text-text-white group-disabled/date:text-text-white/50',
                            'in-focus-visible:outline-[0.2rem] in-focus-visible:outline-offset-[0.2rem]',
                            isSheet
                              ? 'in-focus-visible:outline-text-white'
                              : 'in-focus-visible:outline-brand-secondary',
                          )}
                        >
                          {date.getUTCDate()}
                        </span>
                      </button>
                    ) : null}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
