'use client';

import { useAtomValue, useSetAtom } from 'jotai';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { cn } from '@/shared/utils/cn';

import { Toast } from './Toast';
import { ToastAnnouncer } from './ToastAnnouncer';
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
    let dialog: HTMLDialogElement | null = null;
    let parentDialogs: HTMLDialogElement[] = [];

    // 언마운트 뒤에는 조상 관계도 끊어지므로 현재 대상의 부모만 미리 보관합니다.
    const getParentDialogs = (target: HTMLElement | null): HTMLDialogElement[] => {
      const parent = target?.parentElement?.closest<HTMLDialogElement>('dialog[open]');
      return parent ? [parent, ...getParentDialogs(parent)] : [];
    };

    const handleTargetChange = () => {
      if (!active || (dialog?.isConnected && dialog.open)) return;
      dialog =
        document.activeElement?.closest<HTMLDialogElement>('dialog[open]') ??
        parentDialogs.find((parent) => parent.isConnected && parent.open) ??
        null;
      parentDialogs = getParentDialogs(dialog);
      setContainer(dialog ?? document.body);
      if (!dialog) {
        observer.disconnect();
        document.removeEventListener('close', handleTargetChange, true);
      }
    };
    const observer = new MutationObserver(handleTargetChange);

    // 현재 이벤트의 모달·포커스 변경이 끝난 뒤 포털을 연결합니다.
    queueMicrotask(() => {
      if (!active) return;
      handleTargetChange();
      if (!dialog) return;
      // 표시 중인 대상의 제거만 감지하며, 모달의 전체 개방 순서는 추적하지 않습니다.
      observer.observe(document.body, { childList: true, subtree: true });
      document.addEventListener('close', handleTargetChange, true);
    });
    return () => {
      active = false;
      observer.disconnect();
      document.removeEventListener('close', handleTargetChange, true);
    };
  }, [toastId]);

  useEffect(() => {
    const viewport = viewportRef.current;
    // 구형 브라우저에서는 미지원 선택자와 Popover API를 호출하지 않습니다.
    if (!viewport || !viewport.isConnected || !('showPopover' in viewport)) return;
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

  const isInModal = container?.tagName === 'DIALOG';

  return (
    <>
      <ToastAnnouncer
        toastId={toastId}
        message={isInModal ? undefined : toast?.message}
        hidden={isInModal}
      />
      {container
        ? createPortal(
            <>
              {/*
                Figma 6-1 기준: 하단 버튼(5.2rem + 아래 2rem) 위 1.5rem에 토스트 자리(4.4rem)를 두고, 토스트는 그 자리 아래에서 0.9rem 위에 뜹니다.
                7.2rem + 1.5rem + 0.9rem = 9.6rem. 안전 영역이 2rem보다 크면 버튼과 함께 올라갑니다.
                버튼 바로 위에 토스트 자리가 없는 화면은 --toast-bottom으로 위치를 바꿉니다. (layout.css의 data-toast-raised)
              */}
              <div
                ref={viewportRef}
                popover={'showPopover' in container ? 'manual' : undefined}
                aria-hidden='true'
                className='pointer-events-none fixed inset-x-0 top-auto bottom-[var(--toast-bottom,max(9.6rem,calc(env(safe-area-inset-bottom)+7.6rem)))] z-[100] m-0 mx-auto w-[calc(100%-4rem)] max-w-[41rem] overflow-visible border-0 bg-transparent p-0 text-inherit'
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
              </div>
              {/* 모달 밖은 inert 상태이므로, 내부에도 빈 영역을 먼저 마련한 뒤 안내합니다. */}
              {isInModal ? <ToastAnnouncer toastId={toastId} message={toast?.message} /> : null}
            </>,
            container,
          )
        : null}
    </>
  );
};
