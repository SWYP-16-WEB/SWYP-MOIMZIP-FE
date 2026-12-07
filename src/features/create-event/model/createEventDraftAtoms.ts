import { atom } from 'jotai';

import { type CreateEventDraftUpdate, createInitialDraft } from './createEventDraft';
import { copyDraft, readDraft, removeDraft, writeDraft } from './draftStorage';

const draftStateAtom = atom({
  draft: createInitialDraft(),
  isRestored: false,
  storageAvailable: true,
});

export const createEventDraftAtom = atom((get) => get(draftStateAtom));

export const restoreCreateEventDraftAtom = atom(null, (get, set) => {
  if (typeof window === 'undefined' || get(draftStateAtom).isRestored) return;
  const { draft, storageAvailable } = readDraft();
  set(draftStateAtom, {
    draft: draft ?? createInitialDraft(),
    isRestored: true,
    storageAvailable,
  });
});

export const updateCreateEventDraftAtom = atom(null, (get, set, update: CreateEventDraftUpdate) => {
  // 초기 effect보다 먼저 갱신해도 저장된 나머지 필드를 잃지 않습니다.
  set(restoreCreateEventDraftAtom);
  const current = get(draftStateAtom);
  const patch = typeof update === 'function' ? update(copyDraft(current.draft)) : update;
  // undefined는 갱신 생략으로 보고, 선택 정보 삭제는 null로 명시합니다.
  const definedPatch = Object.fromEntries(
    Object.entries(patch).filter(([, value]) => value !== undefined),
  );
  const draft = copyDraft({ ...current.draft, ...definedPatch });
  const storageAvailable = writeDraft(draft);
  set(draftStateAtom, { draft, isRestored: true, storageAvailable });
});

// 생성 성공 시 호출합니다. 제출 실패·일반 화면 이동에서는 초기화하지 않습니다.
export const clearCreateEventDraftAtom = atom(null, (_get, set) => {
  const storageAvailable = removeDraft();
  set(draftStateAtom, { draft: createInitialDraft(), isRestored: true, storageAvailable });
});
