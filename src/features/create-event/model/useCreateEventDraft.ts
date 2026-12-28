'use client';

import { useSetAtom, useStore } from 'jotai';
import { useCallback, useEffect, useSyncExternalStore } from 'react';

import {
  clearCreateEventDraftAtom,
  createEventDraftAtom,
  prepareCreateEventLoginAtom,
  restoreCreateEventDraftAtom,
  updateCreateEventDraftAtom,
} from './createEventDraftAtoms';

// 사진은 업로드 성공 후 원격 photoKey·photoUrl만 초안에 보관합니다.
export const useCreateEventDraft = () => {
  const store = useStore();
  // cacheComponents가 보존한 화면으로 돌아오면 useAtomValue는 첫 렌더에 떠나기 전 초안을 돌려줍니다.
  // 옛 초안으로 폼을 만들거나 다른 화면으로 보내지 않도록 렌더할 때마다 최신 값을 읽습니다.
  const subscribeDraft = useCallback(
    (onChange: () => void) => store.sub(createEventDraftAtom, onChange),
    [store],
  );
  const getDraftState = useCallback(() => store.get(createEventDraftAtom), [store]);
  const state = useSyncExternalStore(subscribeDraft, getDraftState, getDraftState);
  const restoreDraft = useSetAtom(restoreCreateEventDraftAtom);
  const updateDraft = useSetAtom(updateCreateEventDraftAtom);
  const clearDraft = useSetAtom(clearCreateEventDraftAtom);
  const prepareLogin = useSetAtom(prepareCreateEventLoginAtom);

  useEffect(() => {
    restoreDraft();
  }, [restoreDraft]);

  return { ...state, updateDraft, clearDraft, restoreDraft, prepareLogin };
};
