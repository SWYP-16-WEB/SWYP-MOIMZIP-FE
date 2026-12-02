'use client';

import type { RefObject } from 'react';
import { useLayoutEffect, useRef } from 'react';

// 같은 커밋에서 등록된 시트는 DOM의 부모부터 열어 자식이 최상단에 오도록 합니다.
const pendingDialogs = new Map<HTMLDialogElement, () => void>();
let hasScheduledOpen = false;

const getDialogDepth = (dialog: HTMLDialogElement): number => {
  const parentDialog = dialog.parentElement?.closest('dialog');
  return parentDialog ? getDialogDepth(parentDialog) + 1 : 0;
};

const scheduleDialogOpen = (dialog: HTMLDialogElement, handleOpen: () => void) => {
  pendingDialogs.set(dialog, handleOpen);

  if (!hasScheduledOpen) {
    hasScheduledOpen = true;
    queueMicrotask(() => {
      hasScheduledOpen = false;
      [...pendingDialogs.keys()]
        .sort((first, second) => getDialogDepth(first) - getDialogDepth(second))
        .forEach((pendingDialog) => {
          const handlePendingOpen = pendingDialogs.get(pendingDialog);
          pendingDialogs.delete(pendingDialog);
          handlePendingOpen?.();
        });
    });
  }

  return () => {
    pendingDialogs.delete(dialog);
  };
};

// 여러 시트가 겹쳐 열려도 마지막 시트가 닫힐 때만 스크롤을 복원합니다.
const scrollLocks = new Set<HTMLDialogElement>();
let previousBodyOverflow = '';
let previousRootOverflow = '';

const lockScroll = (dialog: HTMLDialogElement) => {
  if (scrollLocks.size === 0) {
    previousBodyOverflow = document.body.style.overflow;
    previousRootOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
  }
  scrollLocks.add(dialog);

  return () => {
    scrollLocks.delete(dialog);
    if (scrollLocks.size !== 0) return;
    document.body.style.overflow = previousBodyOverflow;
    document.documentElement.style.overflow = previousRootOverflow;
  };
};

export const useBottomSheet = (open: boolean, initialFocusRef?: RefObject<HTMLElement | null>) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const latestInitialFocusRef = useRef(initialFocusRef);

  // 초기 포커스 대상이 바뀌어도 열린 모달의 수명과 중첩 순서는 유지합니다.
  useLayoutEffect(() => {
    latestInitialFocusRef.current = initialFocusRef;
  }, [initialFocusRef]);

  // 조건부 렌더링으로 제거될 때도 DOM이 분리되기 전에 닫아 포커스를 복원합니다.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;

    let unlockScroll: (() => void) | undefined;
    const viewport = window.visualViewport;

    const handleViewportChange = () => {
      const height = viewport?.height ?? window.innerHeight;
      const offsetTop = viewport?.offsetTop ?? 0;
      const bottom = Math.max(0, window.innerHeight - height - offsetTop);
      // 가상 키보드가 열려도 본문과 하단 버튼을 보이는 뷰포트 안에 유지합니다.
      dialog.style.setProperty('--sheet-viewport-height', `${height}px`);
      dialog.style.setProperty('--sheet-viewport-bottom', `${bottom}px`);
    };

    const cancelOpen = scheduleDialogOpen(dialog, () => {
      // 브라우저의 top layer, 포커스 가두기, 배경 inert, 닫힌 뒤 포커스 복귀를 사용합니다.
      dialog.showModal();
      unlockScroll = lockScroll(dialog);
      handleViewportChange();
      viewport?.addEventListener('resize', handleViewportChange);
      viewport?.addEventListener('scroll', handleViewportChange);
      window.addEventListener('resize', handleViewportChange);

      // React autoFocus의 마운트 시점이 아니라 모달이 열린 뒤에 포커스를 지정합니다.
      const initialFocus = latestInitialFocusRef.current?.current;
      if (initialFocus && dialog.contains(initialFocus)) initialFocus.focus();
    });

    return () => {
      cancelOpen();
      viewport?.removeEventListener('resize', handleViewportChange);
      viewport?.removeEventListener('scroll', handleViewportChange);
      window.removeEventListener('resize', handleViewportChange);
      // 부모가 제거될 때도 포커스가 안쪽 시트 → 부모 → 실행 버튼 순으로 복원되게 합니다.
      [...dialog.querySelectorAll<HTMLDialogElement>('dialog[open]')]
        .reverse()
        .forEach((childDialog) => childDialog.close());
      if (dialog.open) dialog.close();
      unlockScroll?.();
    };
  }, [open]);

  return dialogRef;
};
