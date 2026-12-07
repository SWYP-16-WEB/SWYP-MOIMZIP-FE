'use client';

import { useAtomValue, useSetAtom } from 'jotai';
import { useEffect } from 'react';

import {
  clearCreateEventDraftAtom,
  createEventDraftAtom,
  restoreCreateEventDraftAtom,
  updateCreateEventDraftAtom,
} from './createEventDraftAtoms';

export const useCreateEventDraft = () => {
  const state = useAtomValue(createEventDraftAtom);
  const restoreDraft = useSetAtom(restoreCreateEventDraftAtom);
  const updateDraft = useSetAtom(updateCreateEventDraftAtom);
  const clearDraft = useSetAtom(clearCreateEventDraftAtom);

  useEffect(() => {
    restoreDraft();
  }, [restoreDraft]);

  return { ...state, updateDraft, clearDraft };
};
