import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { CreateEventDraft } from '@/features/create-event';

import {
  getMockCreateEventResult,
  getPreviewBackPath,
  getPreviewInvitation,
} from './createPreview';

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
  assert.equal(getPreviewInvitation({ ...draft, eventType: null }, null), null);
  assert.equal(getPreviewInvitation({ ...draft, eventAt: 'invalid' }, null), null);
  assert.equal(getPreviewInvitation({ ...draft, title: ' ' }, null), null);
});

test('선택 정보와 사진은 기존 카드 데이터로 전달하고 draft를 변경하지 않는다', () => {
  const source = { ...draft, fee: 15000, settlementInfo: '계좌 정보', photoKey: 'uploaded-key' };
  const before = structuredClone(source);
  const invitation = getPreviewInvitation(source, 'blob:preview');
  assert.equal(invitation?.photoUrl, 'blob:preview');
  assert.equal(invitation?.fee, 15000);
  assert.equal(invitation?.settlementInfo, '계좌 정보');
  assert.equal(invitation?.edited, false);
  assert.deepEqual(source, before);
});

test('로컬 사진이 없으면 원격 사진을 사용하고 선택 정보는 null을 유지한다', () => {
  assert.equal(getPreviewInvitation(draft, null)?.photoUrl, null);
  assert.equal(getPreviewInvitation(draft, null)?.fee, null);
  assert.equal(
    getPreviewInvitation({ ...draft, photoUrl: 'https://example.com/photo.png' }, null)?.photoUrl,
    'https://example.com/photo.png',
  );
});

test('직접 입력 유형의 이름은 제목을 사용한다', () => {
  assert.equal(
    getPreviewInvitation({ ...draft, eventType: 'CUSTOM' }, null)?.customEventType,
    draft.title,
  );
});

test('복귀 경로는 준비 옵션과 체크리스트만 허용한다', () => {
  assert.equal(getPreviewBackPath('checklist'), '/create/checklist');
  assert.equal(getPreviewBackPath(null), '/create/option');
  assert.equal(getPreviewBackPath('https://example.com'), '/create/option');
});

test('목업 생성 결과는 회원에게 관리 코드를 주지 않는다', () => {
  assert.equal(getMockCreateEventResult(true).hostCode, null);
  assert.equal(getMockCreateEventResult(false).hostCode?.length, 16);
  assert.equal(getMockCreateEventResult(false).shareCode.length, 20);
});
