'use client';

import { useAtomValue, useSetAtom } from 'jotai';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { Toast } from './Toast';
import { dismissToastAtom, toastAtom } from './toastAtoms';
import { useToastContainer } from './useToastContainer';

export const ToastViewport = () => {
  const target = useToastContainer();
  const toast = useAtomValue(toastAtom);
  const dismissToast = useSetAtom(dismissToastAtom);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    // 네이티브 모달 위에서도 보이되 포커스와 입력을 가로채지 않습니다.
    if (viewport.matches(':popover-open')) viewport.hidePopover();
    if (toast) viewport.showPopover();
  }, [toast, target]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => dismissToast(toast.id), toast.duration);
    return () => window.clearTimeout(timeout);
  }, [toast, dismissToast]);

  if (!target) return null;

  return createPortal(
    <div
      ref={viewportRef}
      popover='manual'
      role='status'
      aria-live='polite'
      aria-atomic='true'
      className='pointer-events-none fixed inset-x-0 top-auto bottom-[max(10rem,calc(env(safe-area-inset-bottom)+7rem))] m-0 mx-auto w-[calc(100%-4rem)] max-w-[41rem] overflow-visible border-0 bg-transparent p-0 text-inherit'
    >
      {toast && <Toast className='mx-auto'>{toast.message}</Toast>}
    </div>,
    target.container,
  );
};
