'use client';

import Image from 'next/image';
import type { ReactNode } from 'react';
import { useId, useState } from 'react';

import { EVENT_TYPE_META, type EventType } from '@/entities/event';
import { useLayoutKeyboardOpen } from '@/shared/hooks/useLayoutKeyboardOpen';
import {
  Envelope,
  Footer,
  FooterButton,
  Header,
  HeaderBackButton,
  LineInput,
  PageTitle,
} from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

import { type EventFormValues, getEventFormErrors, getToday } from '../model/eventForm';
import { useEventFormClock } from '../model/useEventFormClock';
import { EventDateField } from './EventDateField';
import { EventFormField } from './EventFormField';
import { FIELD_FOOTER_SCROLL_MARGIN } from './footerScrollMargin';

interface EventFormProps {
  mode: 'create' | 'edit';
  values: EventFormValues;
  originalValues?: EventFormValues;
  eventType: EventType | null;
  // 입력칸 잠금입니다.
  disabled?: boolean;
  // 저장·업로드 중 여부 등 화면 훅이 계산한 제출 가능 여부입니다. 입력값 검증은 폼이 합칩니다.
  canSubmit: boolean;
  // 서버가 거부한 입력칸(수정 API-05의 VALIDATION_FAILED). 화면 검사 결과와 함께 표시합니다.
  invalidFields?: (keyof EventFormValues)[];
  photoAction: ReactNode;
  onChange: (patch: Partial<EventFormValues>) => void;
  onSubmit: () => void;
  onBack: () => void;
}

export const EventForm = ({
  mode,
  values,
  originalValues,
  eventType,
  disabled = false,
  canSubmit,
  invalidFields = [],
  photoAction,
  onChange,
  onSubmit,
  onBack,
}: EventFormProps) => {
  const formId = useId();
  const [calendar, setCalendar] = useState<'date' | 'rsvpDeadline' | null>(null);
  const [touched, setTouched] = useState<Partial<Record<keyof EventFormValues, boolean>>>({});
  const { now, refreshNow } = useEventFormClock();
  const keyboardOpen = useLayoutKeyboardOpen();
  const today = now ? getToday(now) : '';
  const errors = getEventFormErrors(
    values,
    now ?? new Date(0),
    mode === 'edit' ? originalValues : undefined,
  );
  const submittable = canSubmit && Boolean(now) && !Object.values(errors).some(Boolean);
  const eventTypeMeta = EVENT_TYPE_META[eventType ?? 'CUSTOM'];
  const fieldId = (field: keyof EventFormValues) => `${formId}-${field}`;
  const fieldError = (field: keyof EventFormValues) =>
    touched[field] || ((field === 'date' || field === 'rsvpDeadline') && values[field])
      ? errors[field]
      : undefined;
  const isInvalid = (field: keyof EventFormValues) =>
    invalidFields.includes(field) || Boolean(fieldError(field));
  // 수정 모드에는 명세에 없는 인라인 문구를 새로 노출하지 않습니다.
  const fieldMessage = (field: keyof EventFormValues) =>
    mode === 'create' ? fieldError(field) : undefined;
  const inputProps = (field: keyof EventFormValues) => ({
    id: fieldId(field),
    disabled,
    invalid: isInvalid(field),
    'aria-describedby': fieldMessage(field) ? `${fieldId(field)}-error` : undefined,
    onBlur: () => setTouched((current) => ({ ...current, [field]: true })),
  });

  return (
    // 3-2는 생성·수정 모두 기본 단색 + 블루 센터 그라디언트 배경입니다(BUG-004).
    <div className='screen-bg-center flex flex-1 flex-col'>
      <Header left={<HeaderBackButton onClick={onBack} />} />
      <main className='flex flex-1 flex-col'>
        <PageTitle>{mode === 'create' ? '초대장을 작성해주세요' : '초대장 수정하기'}</PageTitle>
        <section
          aria-label='초대장 정보'
          className='mt-[1.5rem] -mb-[0.578rem] flex flex-1 flex-col'
        >
          <Envelope
            icon={
              <Image
                src={eventTypeMeta.image}
                alt=''
                sizes='(max-width: 550px) 38.462vw, 212px'
                className='size-full object-contain'
              />
            }
            growable
            className='flex-1'
          >
            <form
              id={formId}
              noValidate
              aria-busy={!canSubmit}
              className={cn(
                'flex shrink-0 flex-col gap-0 px-[7.949cqw] pt-[5.897cqw]',
                FIELD_FOOTER_SCROLL_MARGIN,
                // 마지막 입력칸은 봉투 앞면 위에 남기고, 캘린더는 별도 시트에서 표시합니다.
                'pb-[26.923cqw]',
              )}
              // 브라우저는 포커스한 입력칸이 화면 안에 있으면 스크롤하지 않아, 고정 버튼 뒤에 있는 입력칸이 그대로 가려집니다.
              // scroll-margin을 반영하는 scrollIntoView로 버튼 위까지 올립니다. (이미 버튼 위에 있으면 움직이지 않습니다)
              onFocus={(event) => {
                if (event.target instanceof HTMLInputElement)
                  event.target.scrollIntoView({ block: 'nearest' });
              }}
              onSubmit={(event) => {
                event.preventDefault();
                const currentErrors = getEventFormErrors(
                  values,
                  refreshNow(),
                  mode === 'edit' ? originalValues : undefined,
                );
                if (Object.values(currentErrors).some(Boolean)) {
                  setTouched(
                    Object.fromEntries(Object.keys(currentErrors).map((field) => [field, true])),
                  );
                  return;
                }
                if (canSubmit) onSubmit();
              }}
            >
              <EventFormField
                id={fieldId('title')}
                label='제목'
                required
                error={fieldMessage('title')}
              >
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
                invalid={isInvalid('date')}
                error={fieldMessage('date')}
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
              <EventFormField
                id={fieldId('time')}
                label='시간'
                required
                error={fieldMessage('time')}
              >
                <LineInput
                  {...inputProps('time')}
                  required
                  value={values.time}
                  placeholder='예) 18시 30분'
                  inputMode='text'
                  autoComplete='off'
                  onChange={(event) => onChange({ time: event.target.value })}
                  className='py-[0.45rem]'
                />
              </EventFormField>
              <EventFormField
                id={fieldId('place')}
                label='장소'
                required
                error={fieldMessage('place')}
              >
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
              <EventFormField id={fieldId('fee')} label='참가비' error={fieldMessage('fee')}>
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
                error={fieldMessage('settlementInfo')}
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
                invalid={isInvalid('rsvpDeadline')}
                error={fieldMessage('rsvpDeadline')}
                onToggle={() => setCalendar(calendar === 'rsvpDeadline' ? null : 'rsvpDeadline')}
                onChange={(rsvpDeadline) => {
                  onChange({ rsvpDeadline });
                  setCalendar(null);
                }}
              />
            </form>
          </Envelope>
        </section>
        {/* 키보드가 레이아웃을 줄이는 WebView(Android 카카오톡 인앱)에서는 고정 버튼이 키보드 위로 올라와 입력칸을 가리므로 입력 중에는 숨깁니다. */}
        <Footer fixed className={keyboardOpen ? 'invisible' : undefined}>
          <FooterButton
            type='submit'
            form={formId}
            disabled={!submittable}
            className='disabled:opacity-100'
          >
            다음
          </FooterButton>
        </Footer>
      </main>
    </div>
  );
};
