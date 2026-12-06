'use client';

import { useAtomValue, useSetAtom } from 'jotai';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { cn } from '@/shared/utils/cn';

import { Toast } from './Toast';
import {
  clearToastByIdAtom,
  dismissToastByIdAtom,
  TOAST_FADE_DURATION,
  toastAtom,
} from './toastAtoms';

export const ToastViewport = () => {
  const toast = useAtomValue(toastAtom);
  const dismissToastById = useSetAtom(dismissToastByIdAtom);
  const clearToastById = useSetAtom(clearToastByIdAtom);
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const toastId = toast?.id;

  useEffect(() => {
    if (!toastId) return;
    let active = true;
    // 토스트가 뜰 때 포커스가 있는 모달만 확인하고, 상시 DOM 추적은 하지 않습니다.
    const dialog = document.activeElement?.closest<HTMLDialogElement>('dialog[open]');
    const handleClose = () => setContainer(document.body);
    // 현재 이벤트의 모달·포커스 변경이 끝난 뒤 포털을 연결합니다.
    queueMicrotask(() => {
      if (active) setContainer(dialog?.isConnected && dialog.open ? dialog : document.body);
    });
    dialog?.addEventListener('close', handleClose);
    return () => {
      active = false;
      dialog?.removeEventListener('close', handleClose);
    };
  }, [toastId]);

  useEffect(() => {
    const viewport = viewportRef.current;
    // 구형 브라우저에서는 미지원 선택자와 Popover API를 호출하지 않습니다.
    if (!viewport || !('showPopover' in viewport)) return;
    if (viewport.matches(':popover-open')) viewport.hidePopover();
    if (toastId) viewport.showPopover();
  }, [toastId, container]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(
      () => (toast.closing ? clearToastById(toast.id) : dismissToastById(toast.id)),
      toast.closing ? TOAST_FADE_DURATION : toast.duration,
    );
    return () => window.clearTimeout(timeout);
  }, [toast, clearToastById, dismissToastById]);

  if (!container) return null;

  return createPortal(
    <div
      ref={viewportRef}
      popover={'showPopover' in container ? 'manual' : undefined}
      role='status'
      aria-live='polite'
      aria-atomic='true'
      className='pointer-events-none fixed inset-x-0 top-auto bottom-[max(10rem,calc(env(safe-area-inset-bottom)+7rem))] z-[100] m-0 mx-auto w-[calc(100%-4rem)] max-w-[41rem] overflow-visible border-0 bg-transparent p-0 text-inherit'
    >
      {toast ? (
        <Toast
          className={cn(
            'mx-auto transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0',
            toast.closing ? 'opacity-0' : 'opacity-100',
          )}
        >
          {toast.message}
        </Toast>
      ) : null}
    </div>,
    container,
  );
};
