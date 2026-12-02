'use client';

import { useLayoutEffect, useRef } from 'react';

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

export const useBottomSheet = (open: boolean) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // 조건부 렌더링으로 제거될 때도 DOM이 분리되기 전에 닫아 포커스를 복원합니다.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;

    // 브라우저의 top layer, 포커스 가두기, 배경 inert, 닫힌 뒤 포커스 복귀를 사용합니다.
    dialog.showModal();
    const unlockScroll = lockScroll(dialog);
    const viewport = window.visualViewport;

    const handleViewportChange = () => {
      const height = viewport?.height ?? window.innerHeight;
      const offsetTop = viewport?.offsetTop ?? 0;
      const bottom = Math.max(0, window.innerHeight - height - offsetTop);
      // 가상 키보드가 열려도 본문과 하단 버튼을 보이는 뷰포트 안에 유지합니다.
      dialog.style.setProperty('--sheet-viewport-height', `${height}px`);
      dialog.style.setProperty('--sheet-viewport-bottom', `${bottom}px`);
    };

    handleViewportChange();
    viewport?.addEventListener('resize', handleViewportChange);
    viewport?.addEventListener('scroll', handleViewportChange);
    window.addEventListener('resize', handleViewportChange);

    return () => {
      viewport?.removeEventListener('resize', handleViewportChange);
      viewport?.removeEventListener('scroll', handleViewportChange);
      window.removeEventListener('resize', handleViewportChange);
      dialog.close();
      unlockScroll();
    };
  }, [open]);

  return dialogRef;
};
