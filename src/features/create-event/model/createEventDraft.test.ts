import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { createStore } from 'jotai';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import { type CreateEventDraft, createInitialDraft } from './createEventDraft';
import {
  clearCreateEventDraftAtom,
  createEventDraftAtom,
  restoreCreateEventDraftAtom,
  updateCreateEventDraftAtom,
} from './createEventDraftAtoms';
import { DRAFT_STORAGE_KEY } from './draftStorage';
import { useCreateEventDraft } from './useCreateEventDraft';

let values: Map<string, string>;
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');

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

test('화면 이동으로 구독이 없어져도 입력값을 유지하고 새 스토어에서 저장값을 복원한다', () => {
  const first = createStore();
  const unsubscribe = first.sub(createEventDraftAtom, () => undefined);
  first.set(updateCreateEventDraftAtom, {
    eventType: 'CUSTOM',
    customEventType: '동창 모임',
    title: '다시 만나요',
    photoKey: 'events/photo.webp',
    photoUrl: 'https://example.com/photo.webp',
    checklistItems: [
      { id: 'item-1', content: '케이크', memo: null, purchaseUrl: null, isDone: true },
    ],
    reminder: { reminderAt: null, title: '내일 만나요', message: '준비물 잊지 마세요' },
  });
  unsubscribe();
  first.set(restoreCreateEventDraftAtom);
  assert.equal(first.get(createEventDraftAtom).draft.title, '다시 만나요');

  const reloaded = createStore();
  assert.equal(reloaded.get(createEventDraftAtom).isRestored, false);
  reloaded.set(restoreCreateEventDraftAtom);
  assert.deepEqual(reloaded.get(createEventDraftAtom).draft, first.get(createEventDraftAtom).draft);
});

test('복원 전에 부분 갱신해도 저장된 다른 입력값을 보존하고 재복원으로 덮어쓰지 않는다', () => {
  const previous = createStore();
  previous.set(updateCreateEventDraftAtom, { title: '기존 제목', place: '서울' });
  const current = createStore();
  current.set(updateCreateEventDraftAtom, { place: '제주' });
  current.set(restoreCreateEventDraftAtom);
  assert.equal(current.get(createEventDraftAtom).draft.title, '기존 제목');
  assert.equal(current.get(createEventDraftAtom).draft.place, '제주');
});

test('함수형 갱신으로 체크리스트를 이어서 변경하고 일반 유형으로 바꾸면 직접 입력값을 비운다', () => {
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { eventType: 'CUSTOM', title: '모임' });
  store.set(updateCreateEventDraftAtom, (draft) => ({ title: `${draft.customEventType} 제목` }));
  store.set(updateCreateEventDraftAtom, { eventType: 'BIRTHDAY' });
  assert.equal(store.get(createEventDraftAtom).draft.title, '모임 제목');
  assert.equal(store.get(createEventDraftAtom).draft.customEventType, null);
});

test('완료 후 초기화하면 메모리와 저장값이 지워지고 새로고침해도 되살아나지 않는다', () => {
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { title: '생성 완료' });
  values.set('host-code', '별도 데이터');
  store.set(clearCreateEventDraftAtom);
  assert.equal(values.has(DRAFT_STORAGE_KEY), false);
  assert.equal(values.get('host-code'), '별도 데이터');
  const reloaded = createStore();
  reloaded.set(restoreCreateEventDraftAtom);
  assert.deepEqual(reloaded.get(createEventDraftAtom).draft, createInitialDraft());
});

test('손상 JSON·이전 버전·잘못된 중첩 데이터는 복원하지 않고 다른 저장값은 건드리지 않는다', () => {
  const draft = createInitialDraft();
  const malformed = [
    '{invalid',
    JSON.stringify({ version: 0, draft }),
    JSON.stringify({ version: 1, draft: { ...draft, eventType: 'UNKNOWN' } }),
    JSON.stringify({ version: 1, draft: { ...draft, checklistItems: [null] } }),
    JSON.stringify({ version: 1, draft: { ...draft, reminder: { title: 3 } } }),
    JSON.stringify({ version: 1, draft: { ...draft, photoUrl: 'blob:temporary' } }),
  ];
  malformed.forEach((stored) => {
    values.set(DRAFT_STORAGE_KEY, stored);
    values.set('unrelated', 'keep');
    const store = createStore();
    store.set(restoreCreateEventDraftAtom);
    assert.deepEqual(store.get(createEventDraftAtom).draft, draft);
    assert.equal(values.has(DRAFT_STORAGE_KEY), false);
    assert.equal(values.get('unrelated'), 'keep');
  });
});

test('저장소 접근 실패에도 메모리 입력과 초기화는 동작한다', () => {
  Object.defineProperty(window, 'sessionStorage', {
    get: () => {
      throw new Error('storage denied');
    },
  });
  const store = createStore();
  store.set(restoreCreateEventDraftAtom);
  assert.equal(store.get(createEventDraftAtom).storageAvailable, false);
  store.set(updateCreateEventDraftAtom, { title: '메모리 입력' });
  assert.equal(store.get(createEventDraftAtom).draft.title, '메모리 입력');
  store.set(clearCreateEventDraftAtom);
  assert.equal(store.get(createEventDraftAtom).draft.title, '');
  assert.equal(store.get(createEventDraftAtom).storageAvailable, false);
});

test('복원 데이터의 알 수 없는 필드는 버리고 스토어 사이의 메모리 상태는 분리한다', () => {
  values.set(
    DRAFT_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      draft: { ...createInitialDraft(), title: '저장된 제목', file: {}, hostCode: 'secret' },
    }),
  );
  const first = createStore();
  first.set(restoreCreateEventDraftAtom);
  assert.equal('file' in first.get(createEventDraftAtom).draft, false);
  assert.equal('hostCode' in first.get(createEventDraftAtom).draft, false);
  const second = createStore();
  assert.equal(second.get(createEventDraftAtom).draft.title, '');
});

test('브라우저가 없는 서버 렌더링은 저장소에 접근하지 않고 복원 대기 상태로 렌더링한다', () => {
  Reflect.deleteProperty(globalThis, 'window');
  const Consumer = () => {
    const { isRestored } = useCreateEventDraft();
    return createElement('span', null, isRestored ? 'ready' : 'pending');
  };
  assert.match(renderToString(createElement(Consumer)), /pending/);
});

test('저장 용량 초과 시 실패 상태를 알리고 메모리에서 작성을 계속한다', () => {
  window.sessionStorage.setItem = () => {
    throw new Error('QuotaExceededError');
  };
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { title: '저장 실패 후 입력' });
  assert.equal(store.get(createEventDraftAtom).draft.title, '저장 실패 후 입력');
  assert.equal(store.get(createEventDraftAtom).isRestored, true);
  assert.equal(store.get(createEventDraftAtom).storageAvailable, false);
  store.set(updateCreateEventDraftAtom, { place: '서울' });
  assert.equal(store.get(createEventDraftAtom).draft.title, '저장 실패 후 입력');
  assert.equal(store.get(createEventDraftAtom).draft.place, '서울');
});

test('부분 갱신에 undefined가 섞여도 기존 입력을 지우거나 복원 구조를 깨뜨리지 않는다', () => {
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { title: '보존할 제목', place: '서울' });
  store.set(updateCreateEventDraftAtom, { title: undefined, place: '제주' });
  assert.equal(store.get(createEventDraftAtom).draft.title, '보존할 제목');
  const reloaded = createStore();
  reloaded.set(restoreCreateEventDraftAtom);
  assert.equal(reloaded.get(createEventDraftAtom).draft.title, '보존할 제목');
  assert.equal(reloaded.get(createEventDraftAtom).draft.place, '제주');
});

test('임시 사진 URL이 들어와도 저장하지 않고 나머지 입력은 새로고침 후 복원한다', () => {
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { title: '사진 있는 모임', photoUrl: 'blob:temporary' });
  assert.equal(store.get(createEventDraftAtom).draft.photoUrl, null);
  assert.doesNotMatch(values.get(DRAFT_STORAGE_KEY) ?? '', /blob:/);
  const reloaded = createStore();
  reloaded.set(restoreCreateEventDraftAtom);
  assert.equal(reloaded.get(createEventDraftAtom).draft.title, '사진 있는 모임');
});

test('최초 읽기 실패 후 접근이 복구되면 저장값과 메모리 변경 필드만 병합한다', () => {
  const saved = { ...createInitialDraft(), title: '기존 제목', settlementInfo: '정산 안내' };
  values.set(DRAFT_STORAGE_KEY, JSON.stringify({ version: 1, draft: saved }));
  const getItem = window.sessionStorage.getItem;
  window.sessionStorage.getItem = () => {
    throw new Error('temporarily denied');
  };
  const store = createStore();
  store.set(restoreCreateEventDraftAtom);
  store.set(updateCreateEventDraftAtom, { place: '제주' });
  assert.equal(JSON.parse(values.get(DRAFT_STORAGE_KEY)!).draft.title, '기존 제목');
  window.sessionStorage.getItem = getItem;
  store.set(updateCreateEventDraftAtom, { eventType: 'BIRTHDAY' });
  const draft = store.get(createEventDraftAtom).draft;
  assert.equal(draft.title, '기존 제목');
  assert.equal(draft.settlementInfo, '정산 안내');
  assert.equal(draft.place, '제주');
  assert.equal(draft.eventType, 'BIRTHDAY');
  assert.equal(store.get(createEventDraftAtom).storageAvailable, true);
});

test('복원 재시도는 메모리에서 명시한 null·빈 문자열·빈 목록도 보존한다', () => {
  values.set(
    DRAFT_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      draft: {
        ...createInitialDraft(),
        title: '기존',
        fee: 1000,
        checklistItems: [
          { id: '1', content: '준비물', memo: null, purchaseUrl: null, isDone: false },
        ],
      },
    }),
  );
  const getItem = window.sessionStorage.getItem;
  window.sessionStorage.getItem = () => {
    throw new Error('temporarily denied');
  };
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { title: '', fee: null, checklistItems: [] });
  window.sessionStorage.getItem = getItem;
  store.set(restoreCreateEventDraftAtom);
  assert.equal(store.get(createEventDraftAtom).draft.title, '');
  assert.equal(store.get(createEventDraftAtom).draft.fee, null);
  assert.deepEqual(store.get(createEventDraftAtom).draft.checklistItems, []);
});

test('삭제 실패 후 재복원해도 명시적으로 비운 이전 초안은 되살리지 않는다', () => {
  values.set(
    DRAFT_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      draft: {
        ...createInitialDraft(),
        title: '삭제할 제목',
      },
    }),
  );
  const removeItem = window.sessionStorage.removeItem;
  window.sessionStorage.removeItem = () => {
    throw new Error('temporarily denied');
  };
  const store = createStore();
  store.set(clearCreateEventDraftAtom);
  store.set(updateCreateEventDraftAtom, { place: '새 장소' });
  window.sessionStorage.removeItem = removeItem;
  store.set(restoreCreateEventDraftAtom);
  assert.equal(store.get(createEventDraftAtom).draft.title, '');
  assert.equal(store.get(createEventDraftAtom).draft.place, '새 장소');
  const reloaded = createStore();
  reloaded.set(restoreCreateEventDraftAtom);
  assert.equal(reloaded.get(createEventDraftAtom).draft.title, '');
  assert.equal(reloaded.get(createEventDraftAtom).draft.place, '새 장소');
});

test('갱신·기존 저장값의 중복 ID를 보정하고 모든 항목과 제목을 보존한다', () => {
  const items = ['a', 'a', 'a-2', 'a'].map((id, index) => ({
    id,
    content: `항목 ${index}`,
    memo: null,
    purchaseUrl: null,
    isDone: false,
  }));
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { title: '보존', checklistItems: items });
  const updated = store.get(createEventDraftAtom).draft;
  assert.equal(new Set(updated.checklistItems.map(({ id }) => id)).size, 4);
  assert.deepEqual(
    updated.checklistItems.map(({ content }) => content),
    items.map(({ content }) => content),
  );
  assert.deepEqual(
    JSON.parse(values.get(DRAFT_STORAGE_KEY)!).draft.checklistItems,
    updated.checklistItems,
  );
  values.set(
    DRAFT_STORAGE_KEY,
    JSON.stringify({ version: 1, draft: { ...updated, checklistItems: items } }),
  );
  const reloaded = createStore();
  reloaded.set(restoreCreateEventDraftAtom);
  assert.equal(reloaded.get(createEventDraftAtom).draft.title, '보존');
  assert.deepEqual(reloaded.get(createEventDraftAtom).draft.checklistItems, updated.checklistItems);
});

test('직접 입력 유형은 3-2 제목을 이름으로 사용하고 수정·복원·재선택 시 동기화한다', () => {
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { eventType: 'CUSTOM' });
  assert.equal(store.get(createEventDraftAtom).draft.customEventType, null);
  store.set(updateCreateEventDraftAtom, { title: '동창 모임' });
  assert.equal(store.get(createEventDraftAtom).draft.customEventType, '동창 모임');
  store.set(updateCreateEventDraftAtom, { title: '우리 동창회' });
  assert.equal(store.get(createEventDraftAtom).draft.customEventType, '우리 동창회');
  const reloaded = createStore();
  reloaded.set(restoreCreateEventDraftAtom);
  assert.equal(reloaded.get(createEventDraftAtom).draft.customEventType, '우리 동창회');
  reloaded.set(updateCreateEventDraftAtom, { eventType: 'CLUB' });
  assert.equal(reloaded.get(createEventDraftAtom).draft.customEventType, null);
  reloaded.set(updateCreateEventDraftAtom, { eventType: 'CUSTOM' });
  assert.equal(reloaded.get(createEventDraftAtom).draft.customEventType, '우리 동창회');
  reloaded.set(updateCreateEventDraftAtom, { title: '' });
  assert.equal(reloaded.get(createEventDraftAtom).draft.customEventType, null);
});

test('날짜와 시간을 따로 작성한 상태를 저장하고 이전 초안도 그대로 복원한다', () => {
  const first = createStore();
  first.set(updateCreateEventDraftAtom, {
    eventDate: '2027-01-01',
    eventTime: '18:',
    eventAt: null,
  });
  const restored = createStore();
  restored.set(restoreCreateEventDraftAtom);
  const { draft } = restored.get(createEventDraftAtom);
  assert.equal(draft.eventDate, '2027-01-01');
  assert.equal(draft.eventTime, '18:');
  assert.equal(draft.eventAt, null);

  const legacy = { ...createInitialDraft(), eventAt: '2027-01-02T18:30:00+09:00' };
  values.set(DRAFT_STORAGE_KEY, JSON.stringify({ version: 1, draft: legacy }));
  const legacyStore = createStore();
  legacyStore.set(restoreCreateEventDraftAtom);
  assert.equal(legacyStore.get(createEventDraftAtom).draft.eventAt, legacy.eventAt);
});

test('읽기 실패 중 시간만 수정한 뒤 복원해도 저장된 날짜와 정산정보를 보존한다', () => {
  values.set(
    DRAFT_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      draft: {
        ...createInitialDraft(),
        eventAt: '2027-01-01T18:30:00+09:00',
        settlementInfo: '저장한 계좌',
      },
    }),
  );
  const getItem = window.sessionStorage.getItem;
  window.sessionStorage.getItem = () => {
    throw new Error('temporarily denied');
  };
  const store = createStore();
  store.set(restoreCreateEventDraftAtom);
  assert.equal(store.get(createEventDraftAtom).storageAvailable, false);
  store.set(updateCreateEventDraftAtom, { eventTime: '19시' });
  window.sessionStorage.getItem = getItem;
  store.set(restoreCreateEventDraftAtom);
  const { draft } = store.get(createEventDraftAtom);
  assert.equal(draft.eventDate, '2027-01-01');
  assert.equal(draft.eventTime, '19시');
  assert.equal(draft.eventAt, '2027-01-01T19:00:00+09:00');
  assert.equal(draft.settlementInfo, '저장한 계좌');
});

test('읽기 실패 중 날짜만 바꿔도 저장된 시간과 합치고 미완성 입력은 유지한다', () => {
  values.set(
    DRAFT_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      draft: {
        ...createInitialDraft(),
        eventAt: '2027-01-01T18:30:00+09:00',
      },
    }),
  );
  const getItem = window.sessionStorage.getItem;
  window.sessionStorage.getItem = () => {
    throw new Error('temporarily denied');
  };
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { eventDate: '2027-01-02' });
  window.sessionStorage.getItem = getItem;
  store.set(restoreCreateEventDraftAtom);
  assert.equal(store.get(createEventDraftAtom).draft.eventAt, '2027-01-02T18:30:00+09:00');
  store.set(updateCreateEventDraftAtom, { eventTime: '18:' });
  assert.equal(store.get(createEventDraftAtom).draft.eventDate, '2027-01-02');
  assert.equal(store.get(createEventDraftAtom).draft.eventTime, '18:');
  assert.equal(store.get(createEventDraftAtom).draft.eventAt, null);
});

test('이전 형식의 초안에서 시간을 지워도 날짜를 유지하고 일시만 비운다', () => {
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { eventAt: '2027-01-01T18:30:00+09:00' });
  store.set(updateCreateEventDraftAtom, { eventTime: '' });
  assert.equal(store.get(createEventDraftAtom).draft.eventDate, '2027-01-01');
  assert.equal(store.get(createEventDraftAtom).draft.eventAt, null);
});

test('직접 입력의 기존 저장 이름이 제목과 다르거나 읽기에 실패해도 제목 기준으로 복원한다', () => {
  values.set(
    DRAFT_STORAGE_KEY,
    JSON.stringify({
      version: 1,
      draft: {
        ...createInitialDraft(),
        eventType: 'CUSTOM',
        title: '이전 제목',
        customEventType: '다른 유형 이름',
      },
    }),
  );
  const getItem = window.sessionStorage.getItem;
  window.sessionStorage.getItem = () => {
    throw new Error('temporarily denied');
  };
  const store = createStore();
  store.set(updateCreateEventDraftAtom, { title: '새 제목' });
  window.sessionStorage.getItem = getItem;
  store.set(restoreCreateEventDraftAtom);
  assert.equal(store.get(createEventDraftAtom).draft.eventType, 'CUSTOM');
  assert.equal(store.get(createEventDraftAtom).draft.customEventType, '새 제목');
});

test('읽기 실패 중 참가비를 비웠다가 다시 입력하면 저장된 정산 리마인드를 되살리지 않는다', () => {
  const settlementReminder = {
    reminderAt: '2026-12-26T10:00:00+09:00',
    title: '정산 안내',
    message: '참가비를 보내 주세요.',
  };
  const restoreWith = (updates: Partial<CreateEventDraft>[]) => {
    values.set(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        draft: { ...createInitialDraft(), fee: 1000, settlementReminder },
      }),
    );
    const store = createStore();
    const getItem = window.sessionStorage.getItem;
    window.sessionStorage.getItem = () => {
      throw new Error('SecurityError');
    };
    updates.forEach((update) => store.set(updateCreateEventDraftAtom, update));
    window.sessionStorage.getItem = getItem;
    store.set(restoreCreateEventDraftAtom);
    return store.get(createEventDraftAtom).draft;
  };

  const refilled = restoreWith([{ fee: 1000 }, { fee: null }, { fee: 1000 }]);
  assert.equal(refilled.fee, 1000);
  assert.equal(refilled.settlementReminder, null);
  // 다른 항목만 바꿨다면 저장된 정산 리마인드를 유지합니다.
  assert.deepEqual(restoreWith([{ place: '우리집' }]).settlementReminder, settlementReminder);
});
