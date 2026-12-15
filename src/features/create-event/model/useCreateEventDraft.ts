'use client';

import { useAtomValue, useSetAtom } from 'jotai';
import { useEffect } from 'react';

import {
  clearCreateEventDraftAtom,
  createEventDraftAtom,
  prepareCreateEventLoginAtom,
  restoreCreateEventDraftAtom,
  updateCreateEventDraftAtom,
} from './createEventDraftAtoms';

// 사진은 업로드 성공 후 원격 photoKey·photoUrl만 초안에 보관합니다.
export const useCreateEventDraft = () => {
  const state = useAtomValue(createEventDraftAtom);
  const restoreDraft = useSetAtom(restoreCreateEventDraftAtom);
  const updateDraft = useSetAtom(updateCreateEventDraftAtom);
  const clearDraft = useSetAtom(clearCreateEventDraftAtom);
  const prepareLogin = useSetAtom(prepareCreateEventLoginAtom);

  useEffect(() => {
    restoreDraft();
  }, [restoreDraft]);

  return { ...state, updateDraft, clearDraft, restoreDraft, prepareLogin };
};
