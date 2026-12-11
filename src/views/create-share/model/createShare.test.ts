import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { CreateEventDraft } from '@/features/create-event';

const createInitialDraft = (): CreateEventDraft => ({
  eventType: null,
  customEventType: null,
  title: '',
  eventAt: null,
  place: '',
  rsvpDeadline: null,
  settlementInfo: null,
  fee: null,
  photoKey: null,
  photoUrl: null,
  checklistItems: [],
  reminder: null,
});

import { getInvitationShareUrl, getShareInvitation } from './createShare';
import { getMockCreateShareResult } from './mockCreateShare';

test('공유 링크에는 공개 코드만 들어가며 관리 코드는 회원·비회원 응답에 따라 분기한다', () => {
  const guest = getMockCreateShareResult(false);
  const url = getInvitationShareUrl(guest.shareCode, 'https://example.com');
  assert.equal(new URL(url).pathname, `/invitations/${guest.shareCode}`);
  assert.equal(new URL(url).search, '');
  assert.equal(new URL(url).hash, '');
  assert.equal(url.includes(guest.hostCode!), false);
  assert.equal(getMockCreateShareResult(true).hostCode, null);
});

test('실제 초안의 사진·일정·선택 정보를 보존하고 빈 초안을 예시 데이터로 바꾸지 않는다', () => {
  const draft = {
    ...createInitialDraft(),
    eventType: 'BIRTHDAY' as const,
    title: '모임',
    place: '장소',
    eventAt: '2027-01-01T18:00:00+09:00',
    photoUrl: 'https://example.com/photo.png',
    fee: 15000,
    settlementInfo: '계좌',
  };
  const before = structuredClone(draft);
  const invitation = getShareInvitation(draft);
  assert.equal(invitation?.photoUrl, draft.photoUrl);
  assert.equal(invitation?.fee, draft.fee);
  assert.equal(invitation?.settlementInfo, draft.settlementInfo);
  assert.deepEqual(draft, before);
  assert.equal(getShareInvitation(createInitialDraft()), null);
  assert.equal(getShareInvitation({ ...draft, eventAt: 'invalid' }), null);
});
