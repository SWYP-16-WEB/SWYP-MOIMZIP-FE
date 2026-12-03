'use client';

import { useMemo, useSyncExternalStore } from 'react';

interface ToastContainerSnapshot {
  container: HTMLElement;
}

const createToastContainerStore = () => {
  let snapshot: ToastContainerSnapshot | null = null;

  const subscribe = (onChange: () => void) => {
    const dialogs: HTMLDialogElement[] = [
      ...document.querySelectorAll<HTMLDialogElement>('dialog:modal'),
    ];

    const updateContainer = (force = false) => {
      const activeDialogs = dialogs.filter(
        (dialog) => dialog.isConnected && dialog.matches(':modal'),
      );
      dialogs.splice(0, dialogs.length, ...activeDialogs);
      const container = dialogs.at(-1) ?? document.body;
      if (!force && snapshot?.container === container) return;
      snapshot = { container };
      onChange();
    };

    const moveToTop = (dialog: HTMLDialogElement) => {
      const index = dialogs.indexOf(dialog);
      if (index !== -1) dialogs.splice(index, 1);
      dialogs.push(dialog);
    };

    // 이미 열린 모달은 현재 포커스를 기준으로 최상단을 확인합니다.
    const focusedDialog = document.activeElement?.closest<HTMLDialogElement>('dialog:modal');
    if (focusedDialog) moveToTop(focusedDialog);

    const observer = new MutationObserver((records) => {
      let hasModalChange = false;
      records.forEach((record) => {
        if (record.type !== 'attributes' || !(record.target instanceof HTMLDialogElement)) return;
        const dialog = record.target;
        const index = dialogs.indexOf(dialog);
        if (!dialog.isConnected || !dialog.matches(':modal')) {
          if (index !== -1) dialogs.splice(index, 1);
          hasModalChange = true;
          return;
        }
        // 열린 속성의 동일 값 갱신은 순서를 바꾸지 않습니다.
        // 실제 개방 기록만 반영해 같은 프레임의 닫기·재개방도 처리합니다.
        if (record.oldValue !== null) return;
        moveToTop(dialog);
        hasModalChange = true;
      });
      updateContainer(hasModalChange);
    });

    // showModal 직후 포커스가 이동하면 MutationObserver보다 먼저 순서를 반영합니다.
    const handleFocusIn = (event: FocusEvent) => {
      const dialog =
        event.target instanceof Element
          ? event.target.closest<HTMLDialogElement>('dialog:modal')
          : null;
      if (!dialog) return;
      moveToTop(dialog);
      updateContainer();
    };

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['open'],
      attributeOldValue: true,
      childList: true,
      subtree: true,
    });
    document.addEventListener('focusin', handleFocusIn);
    updateContainer();

    return () => {
      observer.disconnect();
      document.removeEventListener('focusin', handleFocusIn);
    };
  };

  return { subscribe, getSnapshot: () => snapshot };
};

const getServerSnapshot = () => null;

export const useToastContainer = () => {
  const store = useMemo(() => createToastContainerStore(), []);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot);
};
