import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';

import {
  clearCreateEventResult,
  readCreateEventResult,
  saveCreateEventResult,
} from './createEventResult';

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
let values: Map<string, string>;
const result = { eventId: 97, shareCode: 'preview0000000000097', hostCode: 'ABCDEFGHJKLMNPQR' };

beforeEach(() => {
  values = new Map();
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      sessionStorage: {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => values.set(key, value),
        removeItem: (key: string) => values.delete(key),
      },
    },
  });
});

afterEach(() => {
  if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow);
  else Reflect.deleteProperty(globalThis, 'window');
});

test('공유 화면으로 넘길 생성 결과를 같은 탭에서 복원한다', () => {
  assert.equal(saveCreateEventResult(result), true);
  assert.deepEqual(readCreateEventResult(), result);
  saveCreateEventResult({ ...result, hostCode: null });
  assert.equal(readCreateEventResult()?.hostCode, null);
});

test('결과를 지워도 draft 등 다른 저장값은 건드리지 않는다', () => {
  values.set('moimzip:create-event-draft', 'draft');
  saveCreateEventResult(result);
  assert.equal(clearCreateEventResult(), true);
  assert.equal(readCreateEventResult(), null);
  assert.equal(values.get('moimzip:create-event-draft'), 'draft');
});

test('손상된 결과는 사용하지 않는다', () => {
  values.set('moimzip:create-event-result', '{broken');
  assert.equal(readCreateEventResult(), null);
  values.set('moimzip:create-event-result', JSON.stringify({ ...result, shareCode: '../invalid' }));
  assert.equal(readCreateEventResult(), null);
});

test('저장소가 차단되면 예외를 전파하지 않는다', () => {
  window.sessionStorage.setItem = () => {
    throw new Error('storage blocked');
  };
  assert.equal(saveCreateEventResult(result), false);
});

test('관리 코드 형식은 공통 도메인 검증을 사용한다', () => {
  for (const hostCode of ['short', 'ABCDEFGHJKLMNPQ0', 'ABCDEFGHJKLMNPQI']) {
    saveCreateEventResult({ ...result, hostCode });
    assert.equal(readCreateEventResult(), null);
  }
  const hostCode = 'abcd-efgh-jklm-npqr';
  saveCreateEventResult({ ...result, hostCode });
  assert.equal(readCreateEventResult()?.hostCode, hostCode);
});
