import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { CreateEventDraft } from '@/features/create-event';
import { ApiError } from '@/shared/api/apiError';

import { getCreateEventFailure, getPreviewBackPath, getPreviewInvitation } from './createPreview';

const draft: CreateEventDraft = {
  customEventType: null,
  rsvpDeadline: null,
  settlementInfo: null,
  fee: null,
  photoKey: null,
  photoUrl: null,
  checklistItems: [],
  reminder: null,
  eventType: 'BIRTHDAY' as const,
  title: '생일 모임',
  place: '성수 파티룸',
  eventAt: '2027-01-01T18:00:00+09:00',
};

test('미완성 초안과 잘못된 일시는 카드 데이터로 만들지 않는다', () => {
  assert.equal(getPreviewInvitation({ ...draft, eventType: null }), null);
  assert.equal(getPreviewInvitation({ ...draft, eventAt: 'invalid' }), null);
  assert.equal(getPreviewInvitation({ ...draft, title: ' ' }), null);
});

test('선택 정보와 사진은 기존 카드 데이터로 전달하고 draft를 변경하지 않는다', () => {
  const source = {
    ...draft,
    fee: 15000,
    settlementInfo: '계좌 정보',
    photoKey: 'uploaded-key',
    photoUrl: 'https://example.com/photo.png',
  };
  const before = structuredClone(source);
  const invitation = getPreviewInvitation(source);
  assert.equal(invitation?.photoUrl, 'https://example.com/photo.png');
  assert.equal(invitation?.fee, 15000);
  assert.equal(invitation?.settlementInfo, '계좌 정보');
  assert.equal(invitation?.edited, false);
  assert.deepEqual(source, before);
});

test('업로드된 원격 사진을 사용하고 선택 정보는 null을 유지한다', () => {
  assert.equal(getPreviewInvitation(draft)?.photoUrl, null);
  assert.equal(getPreviewInvitation(draft)?.fee, null);
  assert.equal(
    getPreviewInvitation({ ...draft, photoUrl: 'https://example.com/photo.png' })?.photoUrl,
    'https://example.com/photo.png',
  );
});

test('직접 입력 유형의 이름은 제목을 사용한다', () => {
  assert.equal(
    getPreviewInvitation({ ...draft, eventType: 'CUSTOM' })?.customEventType,
    draft.title,
  );
});

test('복귀 경로는 준비 옵션과 체크리스트만 허용한다', () => {
  assert.equal(getPreviewBackPath('checklist'), '/create/checklist');
  assert.equal(getPreviewBackPath(null), '/create/option');
  assert.equal(getPreviewBackPath('https://example.com'), '/create/option');
});

const validationError = (...fields: string[]) =>
  new ApiError({
    status: 400,
    code: 'VALIDATION_FAILED',
    message: '입력값을 확인해주세요.',
    errors: fields.map((field) => ({ field, message: `${field} 오류` })),
  });

test('photoKey 오류는 사진을 비우고 3-2로 보낸다', () => {
  assert.deepEqual(getCreateEventFailure(validationError('fee', 'photoKey')), {
    type: 'field',
    destination: 'info',
    message: 'photoKey 오류',
    clearPhoto: true,
  });
});

test('다른 화면에서 입력한 필드 오류는 입력한 화면으로 보낸다', () => {
  assert.deepEqual(getCreateEventFailure(validationError('eventAt')), {
    type: 'field',
    destination: 'info',
    message: 'eventAt 오류',
    clearPhoto: false,
  });
  assert.deepEqual(getCreateEventFailure(validationError('fee')), {
    type: 'field',
    destination: 'infoOptional',
    message: 'fee 오류',
    clearPhoto: false,
  });
  assert.deepEqual(getCreateEventFailure(validationError('reminder.reminderAt')), {
    type: 'field',
    destination: 'reminder',
    message: 'reminder.reminderAt 오류',
    clearPhoto: false,
  });
});

test('세션 만료는 로그인으로, 그 외 오류는 현재 화면에서 처리한다', () => {
  const sessionError = new ApiError({
    status: 401,
    code: 'UNAUTHENTICATED',
    message: '',
    errors: [],
  });
  assert.deepEqual(getCreateEventFailure(sessionError), { type: 'session' });
  assert.equal(getCreateEventFailure(validationError('checklistItems[0].content')), null);
  assert.equal(getCreateEventFailure(new Error('network')), null);
});
