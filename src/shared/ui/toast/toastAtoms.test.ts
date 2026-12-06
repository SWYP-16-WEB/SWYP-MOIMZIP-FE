import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from 'jotai';

import {
  clearToastByIdAtom,
  dismissToastAtom,
  dismissToastByIdAtom,
  showToastAtom,
  toastAtom,
} from './toastAtoms';

test('같은 문구를 다시 띄워도 이전 타이머로 새 토스트가 닫히지 않는다', () => {
  const store = createStore();
  const previousId = store.set(showToastAtom, '복사했어요.');
  const currentId = store.set(showToastAtom, '복사했어요.');
  assert.ok(currentId);
  assert.notEqual(previousId, currentId);
  store.set(dismissToastByIdAtom, previousId);
  assert.equal(store.get(toastAtom)?.closing, false);
  store.set(dismissToastByIdAtom, currentId);
  assert.equal(store.get(toastAtom)?.closing, true);
  store.set(clearToastByIdAtom, currentId);
  assert.equal(store.get(toastAtom), null);
});

test('스토어 간 토스트가 공유되지 않고 빈 문구의 ID로 기존 안내를 닫지 않는다', () => {
  const first = createStore();
  const second = createStore();
  first.set(showToastAtom, '안내', { duration: 5000 });
  const emptyId = first.set(showToastAtom, '   ');
  first.set(dismissToastByIdAtom, emptyId);
  assert.equal(emptyId, undefined);
  assert.equal(first.get(toastAtom)?.duration, 5000);
  assert.equal(first.get(toastAtom)?.closing, false);
  assert.equal(second.get(toastAtom), null);
});

test('수동 닫기는 현재 안내를 페이드아웃하고 중복 요청으로 타이머를 다시 시작하지 않는다', () => {
  const store = createStore();
  store.set(showToastAtom, '안내');
  store.set(dismissToastAtom);
  const closingToast = store.get(toastAtom);
  assert.equal(closingToast?.closing, true);
  store.set(dismissToastAtom);
  assert.equal(store.get(toastAtom), closingToast);
});

test('이전 안내의 페이드 종료가 새 안내를 제거하지 않는다', () => {
  const store = createStore();
  const previousId = store.set(showToastAtom, '이전 안내');
  assert.ok(previousId);
  store.set(dismissToastAtom);
  const currentId = store.set(showToastAtom, '새 안내');
  store.set(clearToastByIdAtom, previousId);
  assert.equal(store.get(toastAtom)?.id, currentId);
  assert.equal(store.get(toastAtom)?.closing, false);
});
