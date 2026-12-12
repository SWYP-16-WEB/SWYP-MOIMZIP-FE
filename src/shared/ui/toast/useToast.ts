'use client';

import { useSetAtom } from 'jotai';

import { dismissToastAtom, showToastAtom } from './toastAtoms';

export const useToast = () => {
  const showToast = useSetAtom(showToastAtom);
  const dismissToast = useSetAtom(dismissToastAtom);
  return { showToast, dismissToast };
};
