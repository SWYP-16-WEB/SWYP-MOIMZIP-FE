'use client';

import { useLayoutEffect } from 'react';

// 공통 레이아웃의 스크롤 영역(data-app-scroll)과 문서 전체를 함께 잠급니다.
const getScrollTargets = () => [
  document.documentElement,
  document.body,
  ...document.querySelectorAll<HTMLElement>('[data-app-scroll]'),
];

const scrollLocks = new Set<symbol>();
let previousOverflows = new Map<HTMLElement, string>();

const lockScroll = () => {
  const token = Symbol();
  if (scrollLocks.size === 0) {
    previousOverflows = new Map(
      getScrollTargets().map((target) => [target, target.style.overflow]),
    );
    previousOverflows.forEach((_, target) => {
      target.style.overflow = 'hidden';
    });
  }
  scrollLocks.add(token);

  return () => {
    scrollLocks.delete(token);
    if (scrollLocks.size !== 0) return;
    previousOverflows.forEach((overflow, target) => {
      target.style.overflow = overflow;
    });
    previousOverflows.clear();
  };
};

export const useScrollLock = (active: boolean) => {
  useLayoutEffect(() => {
    if (!active) return;
    return lockScroll();
  }, [active]);
};
