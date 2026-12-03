import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from 'jotai';

import { dismissToastAtom, showToastAtom, toastAtom } from './toastAtoms';

test('같은 문구를 다시 띄워도 이전 타이머로 새 토스트가 닫히지 않는다', () => {
  const store = createStore();
  const previousId = store.set(showToastAtom, '복사했어요.');
  const currentId = store.set(showToastAtom, '복사했어요.');
  assert.notEqual(previousId, currentId);
  store.set(dismissToastAtom, previousId);
  assert.equal(store.get(toastAtom)?.id, currentId);
  store.set(dismissToastAtom, currentId);
  assert.equal(store.get(toastAtom), null);
});

test('스토어 간 토스트가 공유되지 않고 빈 문구가 기존 안내를 지우지 않는다', () => {
  const first = createStore();
  const second = createStore();
  first.set(showToastAtom, '안내', { duration: 5000 });
  first.set(showToastAtom, '   ');
  assert.equal(first.get(toastAtom)?.duration, 5000);
  assert.equal(second.get(toastAtom), null);
});
