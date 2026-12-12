import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getReminderAction } from './reminderAction';

const EVENT_AT = '2027-01-16T18:30:00+09:00';
const BEFORE = new Date('2027-01-16T18:29:59+09:00').getTime();
const AT_START = new Date(EVENT_AT).getTime();

test('행사 시작 전 NONE이면 새로 설정한다', () => {
  assert.equal(getReminderAction('NONE', EVENT_AT, BEFORE), 'create');
});

test('행사 시작 전 PENDING이면 수정한다', () => {
  assert.equal(getReminderAction('PENDING', EVENT_AT, BEFORE), 'edit');
});

test('SENT면 행사 시작 전이어도 버튼을 숨긴다', () => {
  assert.equal(getReminderAction('SENT', EVENT_AT, BEFORE), null);
});

test('행사 시작 시각부터는 상태와 관계없이 버튼을 숨긴다', () => {
  assert.equal(getReminderAction('NONE', EVENT_AT, AT_START), null);
  assert.equal(getReminderAction('PENDING', EVENT_AT, AT_START + 1), null);
});
