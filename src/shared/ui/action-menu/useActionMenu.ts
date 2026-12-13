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

  // 키보드로 닫을 때는 메뉴를 연 버튼으로 포커스를 돌려줍니다.
  const closeToAnchor = () => {
    latestOnClose.current();
    anchorRef.current?.focus();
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
    if (event.key === 'Tab') {
      latestOnClose.current();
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

  return { menuRef, setItemRef, handleKeyDown };
};
