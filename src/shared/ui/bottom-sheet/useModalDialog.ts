'use client';

import type { RefObject } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';

const pendingDialogs = new Map<HTMLDialogElement, () => void>();
let hasScheduledOpen = false;

const getDialogDepth = (dialog: HTMLDialogElement): number => {
  const parentDialog = dialog.parentElement?.closest('dialog');
  return parentDialog ? getDialogDepth(parentDialog) + 1 : 0;
};

// React의 자식 우선 layout effect 순서와 관계없이 부모부터 엽니다.
const scheduleDialogOpen = (dialog: HTMLDialogElement, handleOpen: () => void) => {
  pendingDialogs.set(dialog, handleOpen);

  if (!hasScheduledOpen) {
    hasScheduledOpen = true;
    requestAnimationFrame(() => {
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

interface ModalDialogOptions {
  open: boolean;
  onClose: () => void;
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** false면 브라우저가 강제로 닫아도(취소할 수 없는 ESC 등) onClose를 부르지 않고 다시 엽니다. */
  dismissible?: boolean;
}

export const useModalDialog = ({
  open,
  onClose,
  initialFocusRef,
  dismissible = true,
}: ModalDialogOptions) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const latestOptions = useRef({ open, onClose, initialFocusRef, dismissible });
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 콜백이나 ref 교체만으로 모달을 다시 열지 않습니다.
  useLayoutEffect(() => {
    latestOptions.current = { open, onClose, initialFocusRef, dismissible };
  }, [open, onClose, initialFocusRef, dismissible]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;

    const openDialog = () => {
      if (!dialog.isConnected || !latestOptions.current.open || dialog.open) return;
      dialog.showModal();
      setIsModalOpen(true);
      const initialFocus = latestOptions.current.initialFocusRef?.current;
      if (initialFocus && dialog.contains(initialFocus)) initialFocus.focus();
    };
    let cancelOpen = scheduleDialogOpen(dialog, openDialog);

    const handleClose = () => {
      // 이전 close 이벤트가 다시 열린 모달에 늦게 도착한 경우는 무시합니다.
      if (dialog.open) return;
      if (latestOptions.current.dismissible) latestOptions.current.onClose();
      // 확인을 기다리는 호출부가 open을 유지하면 모달 상태도 복구합니다.
      // 다음 프레임 전에 open=false가 반영되면 cleanup에서 재개방을 취소합니다.
      cancelOpen = scheduleDialogOpen(dialog, openDialog);
    };

    dialog.addEventListener('close', handleClose);

    return () => {
      cancelOpen();
      // 제어 상태 변경이나 제거로 닫을 때는 닫기 요청을 중복으로 보내지 않습니다.
      dialog.removeEventListener('close', handleClose);
      [...dialog.querySelectorAll<HTMLDialogElement>('dialog[open]')]
        .reverse()
        .forEach((childDialog) => childDialog.close());
      if (dialog.open) dialog.close();
    };
  }, [open]);

  return { dialogRef, active: open && isModalOpen };
};
