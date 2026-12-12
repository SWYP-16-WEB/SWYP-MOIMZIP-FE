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

// 사진 선택 직후의 File·임시 미리보기 URL은 호출 화면에서 별도로 관리합니다.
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
