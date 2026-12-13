'use client';

import type { RefObject } from 'react';

import { useModalDialog } from './useModalDialog';
import { useScrollLock } from './useScrollLock';
import { useVisualViewportVars } from './useVisualViewportVars';

export const useBottomSheet = (
  open: boolean,
  onClose: () => void,
  initialFocusRef?: RefObject<HTMLElement | null>,
  dismissible = true,
) => {
  const { dialogRef, active } = useModalDialog({ open, onClose, initialFocusRef, dismissible });
  useScrollLock(active);
  useVisualViewportVars(dialogRef, active);
  return dialogRef;
};
