'use client';

import type { KeyboardEvent, RefObject } from 'react';
import { useEffect, useRef } from 'react';

interface UseActionMenuOptions {
  open: boolean;
  onClose: () => void;
  anchorRef: RefObject<HTMLElement | null>;
  itemCount: number;
}

export const useActionMenu = ({ open, onClose, anchorRef, itemCount }: UseActionMenuOptions) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const latestOnClose = useRef(onClose);

  useEffect(() => {
    latestOnClose.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    itemRefs.current[0]?.focus();

    // 메뉴를 연 버튼을 다시 누르면 그 버튼이 토글하도록 바깥 클릭에서 제외합니다.
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
      latestOnClose.current();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open, anchorRef]);

  // 닫힌 메뉴는 숨겨지므로, 닫을 때는 항상 메뉴를 연 버튼으로 포커스를 돌려줍니다.
  const closeToAnchor = () => {
    latestOnClose.current();
    anchorRef.current?.focus();
  };

  // 포커스를 먼저 돌려준 뒤 실행해, 항목 동작이 옮긴 포커스(다른 모달 등)를 덮어쓰지 않습니다.
  const selectItem = (onSelect: () => void) => {
    closeToAnchor();
    onSelect();
  };

  const setItemRef = (index: number) => (element: HTMLButtonElement | null) => {
    itemRefs.current[index] = element;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeToAnchor();
      return;
    }
    // 항목은 방향키로만 옮기고(tabIndex -1), Tab은 메뉴를 닫는 키로 씁니다.
    if (event.key === 'Tab') {
      event.preventDefault();
      closeToAnchor();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const currentIndex = itemRefs.current.findIndex(
      (element) => element === document.activeElement,
    );
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const nextIndex = (currentIndex + step + itemCount) % itemCount;
    itemRefs.current[nextIndex]?.focus();
  };

  return { menuRef, setItemRef, selectItem, handleKeyDown };
};
