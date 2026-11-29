'use client';

import type { KeyboardEvent } from 'react';
import { useEffect, useId, useRef, useState } from 'react';

interface UseDropdownOptions {
  optionCount: number;
  selectedIndex: number;
}

export const useDropdown = ({ optionCount, selectedIndex }: UseDropdownOptions) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    optionRefs.current[Math.max(selectedIndex, 0)]?.focus();

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open, selectedIndex]);

  const toggle = () => setOpen((current) => !current);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const setOptionRef = (index: number) => (element: HTMLButtonElement | null) => {
    optionRefs.current[index] = element;
  };

  const handleListKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const currentIndex = optionRefs.current.findIndex(
      (element) => element === document.activeElement,
    );
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const nextIndex = Math.min(Math.max(currentIndex + step, 0), optionCount - 1);
    optionRefs.current[nextIndex]?.focus();
  };

  return { open, listId, rootRef, triggerRef, toggle, close, setOptionRef, handleListKeyDown };
};
