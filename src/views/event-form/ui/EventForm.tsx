'use client';

import Image from 'next/image';
import type { ReactNode } from 'react';
import { useId, useState } from 'react';

import { EVENT_TYPE_META, type EventType } from '@/entities/event';
import { SearchIcon } from '@/shared/assets';
import { useLayoutKeyboardOpen } from '@/shared/hooks/useLayoutKeyboardOpen';
import {
  Envelope,
  Footer,
  FooterButton,
  Header,
  HeaderBackButton,
  IconButton,
  LineInput,
  PageTitle,
  TextButton,
} from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

import {
  type EventFormValues,
  getEventFormErrors,
  getToday,
  PLACE_MAX_LENGTH,
} from '../model/eventForm';
import { type EventFormStep, getErrorStep } from '../model/eventFormSteps';
import { useEventFormClock } from '../model/useEventFormClock';
import { EventDateField } from './EventDateField';
import { EventFormField } from './EventFormField';
import { EventTimeField } from './EventTimeField';
import { FIELD_FOOTER_SCROLL_MARGIN } from './footerScrollMargin';
import { PlaceSearchSheet } from './PlaceSearchSheet';

interface EventFormProps {
  mode: 'create' | 'edit';
  // 1은 필수 정보(3-2A), 2는 선택 정보(3-2B)입니다.
  step: EventFormStep;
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
  step,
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
  const [openPicker, setOpenPicker] = useState<'date' | 'time' | 'rsvpDeadline' | null>(null);
  const [placeSearchOpen, setPlaceSearchOpen] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<keyof EventFormValues, boolean>>>({});
  const { now, refreshNow } = useEventFormClock();
  const keyboardOpen = useLayoutKeyboardOpen();
  const togglePicker = (picker: 'date' | 'time' | 'rsvpDeadline') =>
    setOpenPicker(openPicker === picker ? null : picker);
  const today = now ? getToday(now) : '';
  const errors = getEventFormErrors(
    values,
    now ?? new Date(0),
    mode === 'edit' ? originalValues : undefined,
  );
  // 앞 단계 오류는 버튼을 막지 않고, 누르면 onSubmit이 그 단계로 돌려보냅니다.
  const errorStep = getErrorStep(errors);
  const submittable = canSubmit && Boolean(now) && errorStep !== step;
  const eventTypeMeta = EVENT_TYPE_META[eventType ?? 'CUSTOM'];
  const fieldId = (field: keyof EventFormValues) => `${formId}-${field}`;
  const fieldError = (field: keyof EventFormValues) =>
    touched[field] ||
    ((field === 'date' || field === 'time' || field === 'rsvpDeadline') && values[field])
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
        {/* 3-4와 같이 봉투가 화면 바닥까지 닿고 하단 버튼이 그 위에 놓이므로, 둘을 grid의 같은 칸에 겹칩니다. */}
        <section aria-label='초대장 정보' className='relative mt-[0.5rem] grid flex-1'>
          {/*
            740px 시안 기준이며, 340×660 화면까지 스크롤 없이 들어가도록 남는 높이에 맞춰 줄입니다.
            - 아이콘(--icon): 시안 크기(38.462cqw)를 넘지 않고, 헤더·제목(9.7rem), 입력칸 4개(위 여백 포함 27.3rem),
              봉투 앞면 상단부터 화면 바닥까지(56.198cqw)를 뺀 높이에 맞춥니다. 내지와 겹치는 높이는 아이콘의 26%(시안 39/150)입니다.
            - 내지 최소 높이: 시안 높이(410px = 105.128cqw)와 남는 높이 중 작은 값이며, 단계를 옮겨도 내지가 움직이지 않도록 입력칸 4개 높이보다 작아지지 않습니다.
            오류 문구 등으로 내용이 길어지면 내지가 늘어나고 페이지가 스크롤됩니다.
          */}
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
            className='overflow-y-clip [--icon:max(24cqw,min(38.462cqw,calc((100dvh-37rem-56.198cqw)/0.74)))] [grid-area:1/1]'
            iconClassName='-mb-[calc(var(--icon)*0.26)] size-(--icon)'
            stageClassName='pb-[27.949cqw]'
            paperClassName='min-h-[max(27.3rem+28.249cqw,min(105.128cqw,100dvh-9.7rem-var(--icon)*0.74-27.949cqw))]'
          >
            <form
              id={formId}
              noValidate
              aria-busy={!canSubmit}
              className={cn(
                'flex shrink-0 flex-col gap-[0.5rem] px-[7.949cqw] pt-[3.8rem]',
                FIELD_FOOTER_SCROLL_MARGIN,
                // 마지막 입력칸이 봉투 앞면 위에 오도록 내지 하단부터 앞면 상단까지의 높이를 비웁니다.
                'pb-[28.249cqw]',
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
                const currentErrorStep = getErrorStep(currentErrors);
                if (currentErrorStep !== null && currentErrorStep <= step) {
                  setTouched(
                    Object.fromEntries(
                      Object.entries(currentErrors).map(([field, error]) => [
                        field,
                        Boolean(error),
                      ]),
                    ),
                  );
                  if (currentErrorStep === step) return;
                }
                if (canSubmit) onSubmit();
              }}
            >
              {step === 1 ? (
                <>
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
                    open={openPicker === 'date'}
                    invalid={isInvalid('date')}
                    error={fieldMessage('date')}
                    onToggle={() => togglePicker('date')}
                    onChange={(date) => {
                      onChange({
                        date,
                        ...(date && values.rsvpDeadline && values.rsvpDeadline > date
                          ? { rsvpDeadline: null }
                          : {}),
                      });
                      setOpenPicker(null);
                    }}
                  />
                  <EventTimeField
                    id={fieldId('time')}
                    value={values.time}
                    disabled={disabled}
                    open={openPicker === 'time'}
                    invalid={isInvalid('time')}
                    error={fieldMessage('time')}
                    onToggle={() => togglePicker('time')}
                    onChange={(time) => onChange({ time })}
                  />
                  <EventFormField
                    id={fieldId('place')}
                    label='장소'
                    required
                    error={fieldMessage('place')}
                  >
                    <LineInput
                      {...inputProps('place')}
                      required
                      maxLength={PLACE_MAX_LENGTH}
                      value={values.place}
                      placeholder='장소를 입력해주세요.'
                      className='py-[0.15rem]'
                      action={
                        <IconButton
                          aria-label='장소 검색'
                          aria-haspopup='dialog'
                          aria-expanded={placeSearchOpen}
                          aria-controls={`${fieldId('place')}-search`}
                          className={values.place ? 'bg-bg-primary/60' : 'bg-brand-secondary'}
                          disabled={disabled}
                          onClick={() => setPlaceSearchOpen(true)}
                          icon={<SearchIcon className='size-[2rem]' focusable='false' />}
                        />
                      }
                      onChange={(event) => onChange({ place: event.target.value })}
                    />
                  </EventFormField>
                </>
              ) : (
                <>
                  <EventDateField
                    id={fieldId('rsvpDeadline')}
                    label='게스트 응답마감일'
                    value={values.rsvpDeadline}
                    today={today}
                    minDate={today}
                    maxDate={values.date ?? undefined}
                    disabled={disabled || !now || Boolean(errors.date)}
                    open={openPicker === 'rsvpDeadline'}
                    invalid={isInvalid('rsvpDeadline')}
                    error={fieldMessage('rsvpDeadline')}
                    onToggle={() => togglePicker('rsvpDeadline')}
                    onChange={(rsvpDeadline) => {
                      onChange({ rsvpDeadline });
                      setOpenPicker(null);
                    }}
                  />
                  <EventFormField id={fieldId('fee')} label='참가비' error={fieldMessage('fee')}>
                    <LineInput
                      {...inputProps('fee')}
                      value={values.fee}
                      inputMode='numeric'
                      maxLength={7}
                      placeholder='참가비를 입력해주세요.'
                      className='py-[0.45rem]'
                      onChange={(event) => {
                        if (/^\d*$/.test(event.target.value)) onChange({ fee: event.target.value });
                      }}
                    />
                  </EventFormField>
                  <EventFormField
                    id={fieldId('settlementInfo')}
                    label='정산정보'
                    error={fieldMessage('settlementInfo')}
                  >
                    <LineInput
                      {...inputProps('settlementInfo')}
                      value={values.settlementInfo}
                      maxLength={40}
                      placeholder='은행명, 예금주, 계좌번호를 입력해주세요.'
                      // 폭 340px 화면에서도 안내 문구가 잘리지 않도록 오른쪽 여백을 줄입니다.
                      className='py-[0.45rem] pr-[0.2rem]'
                      onChange={(event) => onChange({ settlementInfo: event.target.value })}
                    />
                  </EventFormField>
                  {/* 정산정보 리마인드 화면(#212)이 만들어지기 전이라 모양만 보여 주고, 누를 수 없음을 스크린리더에 알립니다. */}
                  <TextButton
                    variant='lime'
                    aria-disabled='true'
                    className='mt-[2.5rem] cursor-default self-center'
                  >
                    정산정보 리마인드 알림 설정하기
                  </TextButton>
                </>
              )}
            </form>
          </Envelope>
          {/* 키보드가 레이아웃을 줄이는 WebView(Android 카카오톡 인앱)에서는 고정 버튼이 키보드 위로 올라와 입력칸을 가리므로 입력 중에는 숨깁니다. */}
          <Footer className={cn('[grid-area:1/1]', keyboardOpen && 'invisible')}>
            <FooterButton
              type='submit'
              form={formId}
              disabled={!submittable}
              className='disabled:opacity-100'
              // 1단계 [다음]을 두 번 누르면 같은 자리의 2단계 [다음]까지 눌려 넘어가거나 저장되므로 연속 클릭은 무시합니다.
              onClick={(event) => {
                if (event.detail > 1) event.preventDefault();
              }}
            >
              다음
            </FooterButton>
          </Footer>
        </section>
      </main>
      {/* 시트 안의 검색 form이 초대장 form과 겹치지 않도록 바깥에 둡니다. */}
      <PlaceSearchSheet
        id={`${fieldId('place')}-search`}
        open={placeSearchOpen}
        onClose={() => setPlaceSearchOpen(false)}
        onSelect={(place) => onChange({ place })}
      />
    </div>
  );
};
