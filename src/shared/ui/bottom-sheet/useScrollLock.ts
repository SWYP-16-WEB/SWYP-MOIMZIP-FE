'use client';

import { useLayoutEffect } from 'react';

const scrollLocks = new Set<symbol>();
let previousBodyOverflow = '';
let previousRootOverflow = '';

const lockScroll = () => {
  const token = Symbol();
  if (scrollLocks.size === 0) {
    previousBodyOverflow = document.body.style.overflow;
    previousRootOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
  }
  scrollLocks.add(token);

  return () => {
    scrollLocks.delete(token);
    if (scrollLocks.size !== 0) return;
    document.body.style.overflow = previousBodyOverflow;
    document.documentElement.style.overflow = previousRootOverflow;
  };
};

export const useScrollLock = (active: boolean) => {
  useLayoutEffect(() => {
    if (!active) return;
    return lockScroll();
  }, [active]);
};
