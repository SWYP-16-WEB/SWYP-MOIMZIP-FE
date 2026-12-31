import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AxiosError, type AxiosResponse } from 'axios';

import { ApiError } from '@/shared/api/apiError';

import { getCreateFormValues, getDraftPatch } from './createEventForm';
import { getEditFieldFailure } from './editEventForm';
import {
  type EventFormValues,
  getEventAt,
  getEventFormErrors,
  getTimeLabel,
  getToday,
} from './eventForm';
import { getErrorStep, getEventFormStep } from './eventFormSteps';
import {
  getPhotoError,
  getPhotoUploadErrorMessage,
  PHOTO_ERROR_MESSAGE,
  PHOTO_UNAVAILABLE_MESSAGE,
} from './photoValidation';
import { getClockDelay } from './useEventFormClock';

const NOW = new Date('2026-12-08T12:00:00+09:00');

const values: EventFormValues = {
  title: '생일 모임',
  date: '2027-01-01',
  time: '18:30',
  place: '서울',
  fee: '',
  settlementInfo: '',
  rsvpDeadline: null,
};

test('날짜와 시간을 모두 입력해야 한국 시간대의 eventAt을 만든다', () => {
  assert.equal(getEventAt(null, '18:30'), null);
  assert.equal(getEventAt('2027-01-01', ''), null);
  assert.equal(getEventAt('2027-01-01', '24:00'), null);
  assert.equal(getEventAt('2027-01-01', '23:60'), null);
  assert.equal(getEventAt('2027-01-01', '00:00'), '2027-01-01T00:00:00+09:00');
});

test('오늘과 응답마감일 경계를 검사하고 참가비 미입력은 허용한다', () => {
  assert.ok(Object.values(getEventFormErrors(values, NOW)).every((error) => !error));
  assert.ok(getEventFormErrors({ ...values, date: '2026-12-07' }, NOW).date);
  assert.ok(getEventFormErrors({ ...values, rsvpDeadline: '2027-01-02' }, NOW).rsvpDeadline);
  assert.ok(getEventFormErrors({ ...values, rsvpDeadline: '2026-12-07' }, NOW).rsvpDeadline);
  assert.equal(getEventFormErrors({ ...values, rsvpDeadline: '2027-01-01' }, NOW).rsvpDeadline, '');
  ['0', '-1', '1.5', '10000000'].forEach((fee) =>
    assert.ok(getEventFormErrors({ ...values, fee }, NOW).fee),
  );
  ['1', '9999999'].forEach((fee) =>
    assert.equal(getEventFormErrors({ ...values, fee }, NOW).fee, ''),
  );
});

test('빈 제목·장소와 글자 수 초과를 검증한다', () => {
  assert.ok(getEventFormErrors({ ...values, title: ' ' }, NOW).title);
  assert.ok(getEventFormErrors({ ...values, place: '가'.repeat(31) }, NOW).place);
  assert.equal(getEventFormErrors({ ...values, place: '가'.repeat(30) }, NOW).place, '');
  assert.ok(getEventFormErrors({ ...values, settlementInfo: '가'.repeat(41) }, NOW).settlementInfo);
});

test('브라우저 시간대에 상관없이 한국의 오늘을 계산한다', () => {
  assert.equal(getToday(new Date('2026-12-31T15:00:00Z')), '2027-01-01');
});

test('HEIC 원본·다른 파일 형식과 5MB 초과 파일은 거부하고 경계 크기의 사진은 허용한다', () => {
  assert.ok(getPhotoError({ name: 'photo.HEIC', type: 'image/jpeg', size: 1024 }));
  assert.ok(getPhotoError({ name: 'photo.gif', type: 'image/gif', size: 1024 }));
  assert.ok(getPhotoError({ name: 'photo.png', type: 'image/png', size: 0 }));
  assert.ok(getPhotoError({ name: 'photo.png', type: 'image/png', size: 5 * 1024 * 1024 + 1 }));
  assert.equal(
    getPhotoError({ name: 'photo.webp', type: 'image/webp', size: 5 * 1024 * 1024 }),
    '',
  );
});

test('복원 전 비어 있는 오늘과 잘못된 날짜 입력도 안전하게 처리한다', () => {
  assert.equal(getEventAt('2027-02-30', '18:30'), null);
  assert.ok(getEventFormErrors({ ...values, date: '2027-02-30' }, NOW).date);
});

test('시간 입력은 HH:mm과 H시 m분을 허용하고 동일한 KST 일시로 정규화한다', () => {
  assert.equal(getEventAt('2027-01-01', '18시 30분'), '2027-01-01T18:30:00+09:00');
  assert.equal(getEventAt('2027-01-01', '0시 5분'), '2027-01-01T00:05:00+09:00');
  assert.equal(getEventAt('2027-01-01', '23시59분'), '2027-01-01T23:59:00+09:00');
  assert.equal(getEventAt('2027-01-01', '24시 00분'), null);
  assert.equal(getEventAt('2027-01-01', '18시 60분'), null);
  assert.equal(getEventAt('2027-01-01', '저녁 6시'), null);
  assert.equal(getEventAt('2027-01-01', `${' '.repeat(16)}18:30`), null);
});

test('분을 생략한 정각 입력은 00분으로 변환하고 잘못된 시각은 차단한다', () => {
  assert.equal(getEventAt('2027-01-01', '18시'), '2027-01-01T18:00:00+09:00');
  assert.equal(getEventAt('2027-01-01', '0시'), '2027-01-01T00:00:00+09:00');
  assert.equal(getEventAt('2027-01-01', '23시'), '2027-01-01T23:00:00+09:00');
  assert.equal(getEventAt('2027-01-01', '24시'), null);
  assert.equal(getEventAt('2027-01-01', '18'), null);
  assert.equal(getEventAt('2027-01-01', '18시 60분'), null);
});

test('당일 미래 시각은 허용하고 현재·지난 시각과 과거 날짜는 거부한다', () => {
  assert.equal(getEventFormErrors({ ...values, date: '2026-12-08', time: '18시' }, NOW).time, '');
  assert.equal(getEventFormErrors({ ...values, date: '2026-12-08' }, NOW).date, '');
  assert.ok(getEventFormErrors({ ...values, date: '2026-12-08', time: '12:00' }, NOW).time);
  assert.ok(getEventFormErrors({ ...values, date: '2026-12-08', time: '11:59' }, NOW).time);
  assert.ok(getEventFormErrors({ ...values, date: '2026-12-07' }, NOW).date);
  assert.equal(getEventFormErrors({ ...values, date: '2026-12-09', time: '0시' }, NOW).time, '');
});

test('자정과 분 경계를 기준으로 갱신하고 제출 직전 현재 시각으로 유효성을 재검사한다', () => {
  const before = new Date('2026-12-08T23:59:40+09:00');
  const after = new Date('2026-12-09T00:00:00+09:00');
  assert.equal(getClockDelay(before), 20000);
  const midnight = { ...values, date: '2026-12-09', time: '0시' };
  assert.equal(getEventFormErrors(midnight, before).time, '');
  assert.ok(getEventFormErrors(midnight, after).time);
  assert.ok(getEventFormErrors({ ...midnight, rsvpDeadline: '2026-12-08' }, after).rsvpDeadline);
});

test('폼 변경값은 날짜·시간·참가비만 초안 필드로 변환한다', () => {
  assert.deepEqual(getDraftPatch({ title: '송년회', settlementInfo: '' }), {
    title: '송년회',
    settlementInfo: '',
  });
  assert.deepEqual(getDraftPatch({ date: '2027-01-01', time: '18:30' }), {
    eventDate: '2027-01-01',
    eventTime: '18:30',
  });
  assert.deepEqual(getDraftPatch({ fee: '' }), { fee: null });
  assert.deepEqual(getDraftPatch({ fee: '5000', rsvpDeadline: null }), {
    fee: 5000,
    rsvpDeadline: null,
  });
});

test('초안의 일시와 선택값을 폼 값으로 바꾼다', () => {
  const formValues = getCreateFormValues({
    eventType: 'BIRTHDAY',
    customEventType: null,
    title: '생일 모임',
    place: '서울',
    eventAt: '2027-01-01T18:30:00+09:00',
    rsvpDeadline: null,
    settlementInfo: null,
    fee: 10000,
    photoKey: null,
    photoUrl: null,
    checklistItems: [],
    reminder: null,
  });
  assert.equal(formValues.date, '2027-01-01');
  assert.equal(formValues.time, '18:30');
  assert.equal(formValues.fee, '10000');
  assert.equal(formValues.settlementInfo, '');
});

const apiError = (code: string, errors: { field: string; message: string }[] = []) =>
  new ApiError({ status: 400, code, message: code, errors });

test('수정 저장의 입력 오류는 폼 입력칸과 서버 문구로 바꾸고 알 수 없는 필드는 무시한다', () => {
  assert.deepEqual(
    getEditFieldFailure(
      apiError('VALIDATION_FAILED', [
        { field: 'toString', message: '무시' },
        { field: 'eventAt', message: '일시 오류' },
        { field: 'fee', message: '참가비 오류' },
      ]),
    ),
    { fields: ['date', 'time', 'fee'], message: '일시 오류', resetPhoto: false },
  );
  assert.equal(
    getEditFieldFailure(apiError('VALIDATION_FAILED', [{ field: 'x', message: 'x' }])),
    null,
  );
  assert.equal(getEditFieldFailure(apiError('EVENT_ENDED')), null);
});

test('수정 저장에서 새 사진이 거부되면 원래 사진으로 되돌린다', () => {
  assert.deepEqual(
    getEditFieldFailure(
      apiError('VALIDATION_FAILED', [{ field: 'photoKey', message: '사진 오류' }]),
    ),
    { fields: [], message: '사진 오류', resetPhoto: true },
  );
  assert.equal(getEditFieldFailure(apiError('FILE_TOO_LARGE'))?.resetPhoto, true);
});

test('사진 업로드 실패는 503과 파일 오류에만 확정 문구를 돌려준다', () => {
  const s3Error = (status: number) =>
    new AxiosError('S3', 'ERR_BAD_RESPONSE', undefined, undefined, {
      status,
    } as AxiosResponse);
  const api = (status: number, code: string | null) =>
    new ApiError({ status, code, message: '', errors: [] });

  assert.equal(getPhotoUploadErrorMessage(api(503, null)), PHOTO_UNAVAILABLE_MESSAGE);
  assert.equal(getPhotoUploadErrorMessage(s3Error(503)), PHOTO_UNAVAILABLE_MESSAGE);
  assert.equal(getPhotoUploadErrorMessage(api(400, 'FILE_TOO_LARGE')), PHOTO_ERROR_MESSAGE);
  assert.equal(getPhotoUploadErrorMessage(api(500, null)), '');
  assert.equal(getPhotoUploadErrorMessage(s3Error(403)), '');
});

test('시간은 저장 형식과 상관없이 24시간제 문구로 보여 준다', () => {
  assert.equal(getTimeLabel('18:30'), '18시 30분');
  assert.equal(getTimeLabel('9시'), '9시 00분');
  assert.equal(getTimeLabel(''), '');
});

test('오류가 있는 가장 앞 단계를 찾고 잘못된 step 값은 1단계로 본다', () => {
  assert.equal(getErrorStep(getEventFormErrors(values, NOW)), null);
  assert.equal(getErrorStep(getEventFormErrors({ ...values, fee: '0' }, NOW)), 2);
  assert.equal(getErrorStep(getEventFormErrors({ ...values, fee: '0', place: '' }, NOW)), 1);
  assert.equal(getEventFormStep('/create/fee', null, '/create/fee'), 2);
  assert.equal(getEventFormStep('/create/info', null, '/create/fee'), 1);
  assert.equal(getEventFormStep('/create/info', '2', '/create/fee'), 1);
  assert.equal(getEventFormStep('/events/1/edit', '2', '/events/1/edit?step=2'), 2);
  assert.equal(getEventFormStep('/events/1/edit', '3', '/events/1/edit?step=2'), 1);
  assert.equal(getEventFormStep('/events/1/edit', null, '/events/1/edit?step=2'), 1);
});
