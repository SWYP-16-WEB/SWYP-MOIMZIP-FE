'use client';

import type { RefObject } from 'react';
import { useLayoutEffect } from 'react';

export const useVisualViewportVars = (
  dialogRef: RefObject<HTMLDialogElement | null>,
  active: boolean,
) => {
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !active) return;
    const viewport = window.visualViewport;

    const handleViewportChange = () => {
      const height = viewport?.height ?? window.innerHeight;
      const offsetTop = viewport?.offsetTop ?? 0;
      const bottom = Math.max(0, window.innerHeight - height - offsetTop);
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
    };
  }, [active, dialogRef]);
};
