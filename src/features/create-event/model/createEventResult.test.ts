import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';

import {
  clearCreateEventResult,
  getCreateEventResultState,
  readCreateEventResult,
  saveCreateEventResult,
  subscribeCreateEventResult,
} from './createEventResult';

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
let values: Map<string, string>;
const result = { eventId: 97, shareCode: 'preview0000000000097', hostCode: 'ABCDEFGHJKLMNPQR' };

beforeEach(() => {
  values = new Map();
  const events = new EventTarget();
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      addEventListener: events.addEventListener.bind(events),
      removeEventListener: events.removeEventListener.bind(events),
      dispatchEvent: events.dispatchEvent.bind(events),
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

test('공개 코드는 명세에 없는 20자 제한을 두지 않고 경로 주입만 차단한다', () => {
  saveCreateEventResult({ ...result, shareCode: 'public-code' });
  assert.equal(readCreateEventResult()?.shareCode, 'public-code');
  for (const shareCode of ['', '.', '..', 'bad/code', 'bad?query', 'bad#hash', 'bad code']) {
    saveCreateEventResult({ ...result, shareCode });
    assert.equal(readCreateEventResult(), null);
  }
});

test('저장값이 같으면 snapshot 참조를 유지하고 쓰기·삭제를 구독자에게 알린다', () => {
  const statuses: string[] = [];
  const unsubscribe = subscribeCreateEventResult(() =>
    statuses.push(getCreateEventResultState().status),
  );
  try {
    saveCreateEventResult(result);
    assert.strictEqual(getCreateEventResultState(), getCreateEventResultState());
    clearCreateEventResult(result);
    assert.deepEqual(statuses, ['ready', 'missing']);
  } finally {
    unsubscribe();
  }
  saveCreateEventResult(result);
  assert.deepEqual(statuses, ['ready', 'missing']);
});

test('빈 값·손상 데이터·저장소 읽기 실패를 구분하고 접근 복구 후 다시 읽는다', () => {
  assert.equal(getCreateEventResultState().status, 'missing');
  values.set('moimzip:create-event-result', '{broken');
  assert.equal(getCreateEventResultState().status, 'invalid');
  saveCreateEventResult(result);
  const getItem = window.sessionStorage.getItem;
  window.sessionStorage.getItem = () => {
    throw new Error('blocked');
  };
  assert.equal(getCreateEventResultState().status, 'unavailable');
  window.sessionStorage.getItem = getItem;
  assert.equal(getCreateEventResultState().status, 'ready');
  assert.deepEqual(readCreateEventResult(), result);
});

test('이전 화면이 정리를 요청해도 이후 저장한 새 생성 결과를 삭제하지 않는다', () => {
  saveCreateEventResult(result);
  const next = { ...result, eventId: 98, shareCode: 'next-public-code' };
  saveCreateEventResult(next);
  assert.equal(clearCreateEventResult(result), true);
  assert.deepEqual(readCreateEventResult(), next);
  assert.equal(clearCreateEventResult(next), true);
  assert.equal(readCreateEventResult(), null);
});

test('조건부 정리에서 저장소를 읽지 못하면 추측으로 삭제하지 않는다', () => {
  saveCreateEventResult(result);
  window.sessionStorage.getItem = () => {
    throw new Error('blocked');
  };
  assert.equal(clearCreateEventResult(result), false);
  assert.equal(values.get('moimzip:create-event-result'), JSON.stringify(result));
});

test('조회 결과를 수정해도 캐시와 다른 소비자의 결과는 바뀌지 않는다', () => {
  saveCreateEventResult(result);
  const read = readCreateEventResult()!;
  read.shareCode = 'changed';
  assert.deepEqual(readCreateEventResult(), result);
});

test('서버에서는 클라이언트에 남은 snapshot과 무관하게 대기 상태만 반환한다', () => {
  saveCreateEventResult(result);
  getCreateEventResultState();
  Reflect.deleteProperty(globalThis, 'window');
  assert.equal(getCreateEventResultState().status, 'loading');
  assert.equal(readCreateEventResult(), null);
});
