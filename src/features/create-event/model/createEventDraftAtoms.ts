import { atom } from 'jotai';

import { hasSettlementDetail } from '@/entities/event';

import {
  type CreateEventDraft,
  type CreateEventDraftUpdate,
  createInitialDraft,
} from './createEventDraft';
import { clearCreateEventLoginEntry, prepareCreateEventLogin } from './createEventLogin';
import { copyDraft, mergeDraft, readDraft, removeDraft, writeDraft } from './draftStorage';

const draftStateAtom = atom({
  draft: createInitialDraft(),
  // UI가 메모리 상태로도 작성을 시작할 수 있는지 나타냅니다.
  isRestored: false,
  storageAvailable: true,
});

// 읽기 실패 시에는 변경 필드만 보관해, 접근 복구 후 저장값 위에 병합합니다.
const pendingPatchAtom = atom<Partial<CreateEventDraft>>({});
const storageRestoreStateAtom = atom<'pending' | 'restored' | 'cleared'>('pending');

export const createEventDraftAtom = atom((get) => get(draftStateAtom));

export const restoreCreateEventDraftAtom = atom(null, (get, set) => {
  if (typeof window === 'undefined') return;
  const restoreState = get(storageRestoreStateAtom);
  const current = get(draftStateAtom);
  if (restoreState === 'restored') {
    // 복원 이후 쓰기만 실패했다면 저장값을 다시 읽지 않고 메모리의 최신 초안을 재저장합니다.
    if (!current.storageAvailable)
      set(draftStateAtom, { ...current, storageAvailable: writeDraft(current.draft) });
    return;
  }

  // 삭제가 실패했더라도 명시적으로 비운 이전 초안을 다시 읽지 않습니다.
  if (restoreState === 'cleared') {
    let storageAvailable = removeDraft();
    if (storageAvailable) {
      set(storageRestoreStateAtom, 'restored');
      if (Object.keys(get(pendingPatchAtom)).length > 0) {
        storageAvailable = writeDraft(current.draft);
      }
      set(pendingPatchAtom, {});
    }
    set(draftStateAtom, { ...current, isRestored: true, storageAvailable });
    return;
  }

  const restored = readDraft();
  if (!restored.storageAvailable) {
    set(draftStateAtom, { ...current, isRestored: true, storageAvailable: false });
    return;
  }

  const pendingPatch = get(pendingPatchAtom);
  const draft = mergeDraft(restored.draft ?? createInitialDraft(), pendingPatch);
  const storageAvailable = Object.keys(pendingPatch).length > 0 ? writeDraft(draft) : true;
  set(storageRestoreStateAtom, 'restored');
  set(pendingPatchAtom, {});
  set(draftStateAtom, { draft, isRestored: true, storageAvailable });
});

export const updateCreateEventDraftAtom = atom(null, (get, set, update: CreateEventDraftUpdate) => {
  clearCreateEventLoginEntry();
  set(restoreCreateEventDraftAtom);
  const current = get(draftStateAtom);
  const patch = typeof update === 'function' ? update(copyDraft(current.draft)) : update;
  // undefined는 갱신 생략으로 보고, 선택 정보 삭제는 null로 명시합니다.
  const definedPatch: Partial<CreateEventDraft> = Object.fromEntries(
    Object.entries(patch).filter(([, value]) => value !== undefined),
  );
  // 유형을 실제로 변경할 때만 직접 입력값을 비웁니다. 입력 순서에는 의존하지 않습니다.
  if (
    definedPatch.eventType !== undefined &&
    definedPatch.eventType !== current.draft.eventType &&
    definedPatch.eventType !== 'CUSTOM'
  ) {
    definedPatch.customEventType = null;
  }
  const draft = mergeDraft(current.draft, definedPatch);
  const hasRestoredStorage = get(storageRestoreStateAtom) === 'restored';
  if (!hasRestoredStorage) {
    const pendingPatch = { ...get(pendingPatchAtom), ...definedPatch };
    // 일시 변경 등으로 비워진 리마인드가 저장소 복구 때 다시 적용되지 않도록, 보관한 값도 함께 비웁니다.
    if (pendingPatch.reminder && !draft.reminder) pendingPatch.reminder = null;
    // 참가비와 정산정보를 모두 비웠다면, 아직 읽지 못한 저장값에 있던 정산 리마인드도 함께 비웁니다.
    const clearsSettlement =
      (definedPatch.fee !== undefined || definedPatch.settlementInfo !== undefined) &&
      !hasSettlementDetail(draft);
    if (clearsSettlement || (pendingPatch.settlementReminder && !draft.settlementReminder))
      pendingPatch.settlementReminder = null;
    set(pendingPatchAtom, pendingPatch);
  }
  // 기존 저장값을 읽지 못했다면 빈 필드를 포함한 전체 상태로 덮어쓰지 않습니다.
  const storageAvailable = hasRestoredStorage ? writeDraft(draft) : false;
  set(draftStateAtom, { draft, isRestored: true, storageAvailable });
});

export const clearCreateEventDraftAtom = atom(null, (_get, set) => {
  clearCreateEventLoginEntry();
  const storageAvailable = removeDraft();
  set(storageRestoreStateAtom, storageAvailable ? 'restored' : 'cleared');
  set(pendingPatchAtom, {});
  set(draftStateAtom, { draft: createInitialDraft(), isRestored: true, storageAvailable });
  return storageAvailable;
});

// 복원 실패 중 쌓인 변경분을 기존 저장값과 병합한 뒤에만 전체 초안을 저장합니다.
export const prepareCreateEventLoginAtom = atom(null, (get, set): boolean => {
  set(restoreCreateEventDraftAtom);
  if (get(storageRestoreStateAtom) !== 'restored') return false;
  const current = get(draftStateAtom);
  const storageAvailable = prepareCreateEventLogin(current.draft);
  set(draftStateAtom, { ...current, storageAvailable });
  return storageAvailable;
});
