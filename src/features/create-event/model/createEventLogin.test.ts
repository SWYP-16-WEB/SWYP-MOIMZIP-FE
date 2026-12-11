import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { createStore } from 'jotai';

import { createInitialDraft } from './createEventDraft';
import {
  clearCreateEventDraftAtom,
  prepareCreateEventLoginAtom,
  updateCreateEventDraftAtom,
} from './createEventDraftAtoms';
import {
  clearCreateEventLoginEntry,
  getCreateEventLoginReturnPath,
  prepareCreateEventLogin,
} from './createEventLogin';
import { DRAFT_STORAGE_KEY, readDraft } from './draftStorage';

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
let values: Map<string, string>;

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

test('로그인 전에 작성 중 정보와 진입점을 저장하고 체크리스트 복귀 경로를 얻는다', () => {
  const draft = {
    ...createInitialDraft(),
    eventType: 'BIRTHDAY' as const,
    title: '생일 모임',
    place: '서울',
  };
  assert.equal(prepareCreateEventLogin(draft), true);
  assert.equal(values.get('login_entry_point'), 'prep_3_3');
  assert.equal(readDraft().draft?.title, draft.title);
  assert.equal(readDraft().draft?.place, draft.place);
  assert.equal(getCreateEventLoginReturnPath(), '/create/checklist');
});

test('저장이 차단되면 로그인 이동 준비를 실패로 반환한다', () => {
  window.sessionStorage.setItem = () => {
    throw new Error('storage blocked');
  };
  assert.equal(prepareCreateEventLogin(createInitialDraft()), false);
  assert.equal(values.has('login_entry_point'), false);
});

test('알 수 없는 진입점과 초안 없는 진입점은 복귀 경로로 사용하지 않는다', () => {
  values.set('login_entry_point', 'prep_3_3');
  assert.equal(getCreateEventLoginReturnPath(), null);
  prepareCreateEventLogin({ ...createInitialDraft(), eventType: 'BIRTHDAY' });
  values.set('login_entry_point', 'https://untrusted.example');
  assert.equal(getCreateEventLoginReturnPath(), null);
});

test('진입점을 지워도 작성 중인 초안은 보존한다', () => {
  prepareCreateEventLogin({ ...createInitialDraft(), eventType: 'BIRTHDAY' });
  const savedDraft = values.get(DRAFT_STORAGE_KEY);
  assert.equal(clearCreateEventLoginEntry(), true);
  assert.equal(getCreateEventLoginReturnPath(), null);
  assert.equal(values.get(DRAFT_STORAGE_KEY), savedDraft);
});

test('다른 로그인 흐름의 진입점은 삭제하지 않는다', () => {
  values.set('login_entry_point', 'other_flow');
  assert.equal(clearCreateEventLoginEntry(), true);
  assert.equal(values.get('login_entry_point'), 'other_flow');
});

test('진입점 저장에 실패하면 초안이 저장됐더라도 이동 준비를 실패로 반환한다', () => {
  window.sessionStorage.setItem = (key, value) => {
    if (key === 'login_entry_point') throw new Error('entry blocked');
    values.set(key, value);
  };
  assert.equal(
    prepareCreateEventLogin({ ...createInitialDraft(), eventType: 'BIRTHDAY', title: '모임' }),
    false,
  );
  assert.equal(readDraft().draft?.title, '모임');
  assert.equal(getCreateEventLoginReturnPath(), null);
});

test('읽기 실패 후 로그인 저장은 기존 사진·정산 정보와 대기 중 변경분을 병합한다', () => {
  const saved = {
    ...createInitialDraft(),
    eventType: 'BIRTHDAY' as const,
    title: '기존 제목',
    photoKey: 'photos/original',
    photoUrl: 'https://example.com/original.png',
    settlementInfo: '보존할 정산 정보',
  };
  values.set(DRAFT_STORAGE_KEY, JSON.stringify({ version: 1, draft: saved }));
  const getItem = window.sessionStorage.getItem;
  window.sessionStorage.getItem = () => {
    throw new Error('temporarily denied');
  };
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { title: '새 제목', place: '새 장소' });
  window.sessionStorage.getItem = getItem;
  assert.equal(store.set(prepareCreateEventLoginAtom), true);
  const restored = readDraft().draft!;
  assert.equal(restored.title, '새 제목');
  assert.equal(restored.place, '새 장소');
  assert.equal(restored.photoKey, saved.photoKey);
  assert.equal(restored.photoUrl, saved.photoUrl);
  assert.equal(restored.settlementInfo, saved.settlementInfo);
  assert.equal(getCreateEventLoginReturnPath(), '/create/checklist');
});

test('읽기가 계속 실패하면 로그인 저장으로 기존 초안을 덮어쓰지 않는다', () => {
  const original = JSON.stringify({
    version: 1,
    draft: { ...createInitialDraft(), title: '보존' },
  });
  values.set(DRAFT_STORAGE_KEY, original);
  window.sessionStorage.getItem = () => {
    throw new Error('storage denied');
  };
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { eventType: 'BIRTHDAY', title: '메모리 입력' });
  assert.equal(store.set(prepareCreateEventLoginAtom), false);
  assert.equal(values.get(DRAFT_STORAGE_KEY), original);
  assert.equal(values.has('login_entry_point'), false);
});

test('초안을 비우면 준비 옵션 로그인 진입점도 지우고 이후 새 초안으로 복귀하지 않는다', () => {
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { eventType: 'BIRTHDAY' });
  assert.equal(store.set(prepareCreateEventLoginAtom), true);
  store.set(clearCreateEventDraftAtom);
  assert.equal(values.has('login_entry_point'), false);
  store.set(updateCreateEventDraftAtom, { eventType: 'CLUB' });
  assert.equal(getCreateEventLoginReturnPath(), null);
});

test('초안 편집은 이전 복귀 의도를 지우되 다른 로그인 흐름은 보존한다', () => {
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { eventType: 'BIRTHDAY' });
  store.set(prepareCreateEventLoginAtom);
  store.set(updateCreateEventDraftAtom, { title: '다시 작성' });
  assert.equal(getCreateEventLoginReturnPath(), null);
  values.set('login_entry_point', 'other_flow');
  store.set(clearCreateEventDraftAtom);
  assert.equal(values.get('login_entry_point'), 'other_flow');
});
