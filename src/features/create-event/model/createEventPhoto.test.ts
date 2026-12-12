import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { createStore } from 'jotai';

import {
  clearCreateEventPhotoAtom,
  createEventPhotoAtom,
  selectCreateEventPhotoAtom,
} from './createEventPhotoAtoms';

const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;
let revoked: string[];
let sequence: number;

beforeEach(() => {
  revoked = [];
  sequence = 0;
  URL.createObjectURL = () => `blob:photo-${++sequence}`;
  URL.revokeObjectURL = (url) => revoked.push(url);
});

afterEach(() => {
  URL.createObjectURL = originalCreateObjectURL;
  URL.revokeObjectURL = originalRevokeObjectURL;
});

test('같은 스토어에서는 화면이 바뀌어도 임시 사진을 읽을 수 있다', () => {
  const store = createStore();
  const file = new File(['photo'], 'photo.png', { type: 'image/png' });
  store.set(selectCreateEventPhotoAtom, file);
  assert.equal(store.get(createEventPhotoAtom)?.file, file);
  assert.equal(store.get(createEventPhotoAtom)?.url, 'blob:photo-1');
  assert.deepEqual(revoked, []);
  assert.equal(createStore().get(createEventPhotoAtom), null);
});

test('사진 교체·삭제 시 이전 URL만 해제한다', () => {
  const store = createStore();
  const file = new File(['photo'], 'photo.png');
  store.set(selectCreateEventPhotoAtom, file);
  store.set(selectCreateEventPhotoAtom, file);
  assert.deepEqual(revoked, ['blob:photo-1']);
  assert.equal(store.get(createEventPhotoAtom)?.url, 'blob:photo-2');
  store.set(selectCreateEventPhotoAtom, null);
  assert.deepEqual(revoked, ['blob:photo-1', 'blob:photo-2']);
  assert.equal(store.get(createEventPhotoAtom), null);
});

test('초기화는 사진을 비우고 반복해도 같은 URL을 다시 해제하지 않는다', () => {
  const store = createStore();
  store.set(selectCreateEventPhotoAtom, new File(['photo'], 'photo.png'));
  store.set(clearCreateEventPhotoAtom);
  store.set(clearCreateEventPhotoAtom);
  assert.equal(store.get(createEventPhotoAtom), null);
  assert.deepEqual(revoked, ['blob:photo-1']);
});
