'use client';

import type { RefObject } from 'react';

import { useModalDialog } from './useModalDialog';
import { useScrollLock } from './useScrollLock';
import { useVisualViewportVars } from './useVisualViewportVars';

export const useBottomSheet = (
  open: boolean,
  onClose: () => void,
  initialFocusRef?: RefObject<HTMLElement | null>,
) => {
  const { dialogRef, active } = useModalDialog({ open, onClose, initialFocusRef });
  useScrollLock(active);
  useVisualViewportVars(dialogRef, active);
  return dialogRef;
};
