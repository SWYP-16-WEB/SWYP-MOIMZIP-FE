'use client';

import type { ReactNode } from 'react';
import { useId, useState } from 'react';

import { EVENT_TYPE_META, type EventType } from '@/entities/event';
import { CustomIcon } from '@/shared/assets';
import { EnvelopeLayout } from '@/shared/layout';
import { Footer, FooterButton, Header, HeaderBackButton, LineInput } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

import { type EventFormValues, getEventFormErrors, getToday } from '../model/eventForm';
import { useEventFormClock } from '../model/useEventFormClock';
import { EventDateField } from './EventDateField';
import { EventFormField } from './EventFormField';

interface EventFormProps {
  mode: 'create' | 'edit';
  values: EventFormValues;
  eventType: EventType | null;
  disabled?: boolean;
  photoAction: ReactNode;
  onChange: (patch: Partial<EventFormValues>) => void;
  onSubmit: () => void;
  onBack: () => void;
}

export const EventForm = ({
  mode,
  values,
  eventType,
  disabled = false,
  photoAction,
  onChange,
  onSubmit,
  onBack,
}: EventFormProps) => {
  const formId = useId();
  const [calendar, setCalendar] = useState<'date' | 'rsvpDeadline' | null>(null);
  const [touched, setTouched] = useState<Partial<Record<keyof EventFormValues, boolean>>>({});
  const { now, refreshNow } = useEventFormClock();
  const today = now ? getToday(now) : '';
  const errors = getEventFormErrors(values, now ?? new Date(0));
  const canSubmit = !disabled && Boolean(now) && !Object.values(errors).some(Boolean);
  const Icon = eventType ? EVENT_TYPE_META[eventType].icon : CustomIcon;
  const fieldId = (field: keyof EventFormValues) => `${formId}-${field}`;
  const fieldError = (field: keyof EventFormValues) =>
    touched[field] || ((field === 'date' || field === 'rsvpDeadline') && values[field])
      ? errors[field]
      : undefined;
  const inputProps = (field: keyof EventFormValues) => ({
    id: fieldId(field),
    disabled,
    invalid: Boolean(fieldError(field)),
    'aria-describedby': fieldError(field) ? `${fieldId(field)}-error` : undefined,
    onBlur: () => setTouched((current) => ({ ...current, [field]: true })),
  });

  return (
    <main className='flex flex-1 flex-col'>
      <EnvelopeLayout
        header={<Header left={<HeaderBackButton onClick={onBack} />} />}
        title={mode === 'create' ? '초대장을 작성해주세요' : '초대장 수정하기'}
        icon={<Icon aria-hidden='true' focusable='false' />}
        footer={
          <Footer>
            <FooterButton
              type='submit'
              form={formId}
              disabled={!canSubmit}
              className='disabled:opacity-100'
            >
              다음
            </FooterButton>
          </Footer>
        }
      >
        <form
          id={formId}
          noValidate
          aria-busy={disabled}
          className={cn(
            'flex shrink-0 flex-col gap-0 px-[7.949cqw] pt-[5.897cqw]',
            calendar && 'pb-[30rem]',
          )}
          onSubmit={(event) => {
            event.preventDefault();
            const currentErrors = getEventFormErrors(values, refreshNow());
            if (Object.values(currentErrors).some(Boolean)) {
              setTouched(
                Object.fromEntries(Object.keys(currentErrors).map((field) => [field, true])),
              );
              return;
            }
            if (!disabled) onSubmit();
          }}
        >
          <EventFormField id={fieldId('title')} label='제목' required error={fieldError('title')}>
            <LineInput
              {...inputProps('title')}
              required
              maxLength={16}
              value={values.title}
              placeholder='제목을 입력해주세요.'
              className='py-[0.15rem]'
              action={photoAction}
              onChange={(event) => onChange({ title: event.target.value })}
            />
          </EventFormField>
          <EventDateField
            id={fieldId('date')}
            label='일시'
            required
            value={values.date}
            today={today}
            minDate={today}
            disabled={disabled || !now}
            open={calendar === 'date'}
            error={fieldError('date')}
            onToggle={() => setCalendar(calendar === 'date' ? null : 'date')}
            onChange={(date) => {
              onChange({
                date,
                ...(date && values.rsvpDeadline && values.rsvpDeadline > date
                  ? { rsvpDeadline: null }
                  : {}),
              });
              setCalendar(null);
            }}
          />
          <EventFormField id={fieldId('time')} label='시간' required error={fieldError('time')}>
            <LineInput
              {...inputProps('time')}
              required
              value={values.time}
              maxLength={16}
              placeholder='예) 18시 30분'
              inputMode='text'
              autoComplete='off'
              onChange={(event) => onChange({ time: event.target.value })}
              className='py-[0.45rem]'
            />
          </EventFormField>
          <EventFormField id={fieldId('place')} label='장소' required error={fieldError('place')}>
            <LineInput
              {...inputProps('place')}
              required
              maxLength={16}
              value={values.place}
              placeholder='장소를 입력해주세요.'
              className='py-[0.45rem]'
              onChange={(event) => onChange({ place: event.target.value })}
            />
          </EventFormField>
          <EventFormField id={fieldId('fee')} label='참가비' error={fieldError('fee')}>
            <LineInput
              {...inputProps('fee')}
              value={values.fee}
              inputMode='numeric'
              maxLength={7}
              placeholder='금액을 입력해주세요.'
              className='py-[0.45rem]'
              onChange={(event) => {
                if (/^\d*$/.test(event.target.value)) onChange({ fee: event.target.value });
              }}
            />
          </EventFormField>
          <EventFormField
            id={fieldId('settlementInfo')}
            label='정산 정보'
            error={fieldError('settlementInfo')}
          >
            <LineInput
              {...inputProps('settlementInfo')}
              value={values.settlementInfo}
              maxLength={40}
              placeholder='은행명, 계좌번호, 예금주'
              className='py-[0.45rem]'
              onChange={(event) => onChange({ settlementInfo: event.target.value })}
            />
          </EventFormField>
          <EventDateField
            id={fieldId('rsvpDeadline')}
            label='응답마감일'
            value={values.rsvpDeadline}
            today={today}
            minDate={today}
            maxDate={values.date ?? undefined}
            disabled={disabled || !now || Boolean(errors.date)}
            open={calendar === 'rsvpDeadline'}
            error={fieldError('rsvpDeadline')}
            onToggle={() => setCalendar(calendar === 'rsvpDeadline' ? null : 'rsvpDeadline')}
            onChange={(rsvpDeadline) => {
              onChange({ rsvpDeadline });
              setCalendar(null);
            }}
          />
        </form>
      </EnvelopeLayout>
    </main>
  );
};
