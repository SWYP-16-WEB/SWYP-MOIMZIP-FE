'use client';

import type { PointerEvent } from 'react';
import { useRef } from 'react';

interface BackdropDismissOptions {
  enabled: boolean;
  onDismiss: () => void;
}

export const useBackdropDismiss = ({ enabled, onDismiss }: BackdropDismissOptions) => {
  const backdropPointerRef = useRef<number | null>(null);

  const hasOutsidePointer = (event: PointerEvent<HTMLDialogElement>) => {
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
    return (
      event.target === event.currentTarget &&
      (event.clientX < left ||
        event.clientX > right ||
        event.clientY < top ||
        event.clientY > bottom)
    );
  };

  const handlePointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    backdropPointerRef.current =
      enabled && event.isPrimary && event.button === 0 && hasOutsidePointer(event)
        ? event.pointerId
        : null;
  };

  const handlePointerUp = (event: PointerEvent<HTMLDialogElement>) => {
    const startedOutside = backdropPointerRef.current === event.pointerId;
    backdropPointerRef.current = null;
    // 본문에서 시작한 선택·드래그가 바깥에서 끝나도 닫지 않습니다.
    if (enabled && startedOutside && hasOutsidePointer(event)) onDismiss();
  };

  const handlePointerCancel = () => {
    backdropPointerRef.current = null;
  };

  return {
    onPointerDown: handlePointerDown,
    onPointerUp: handlePointerUp,
    onPointerCancel: handlePointerCancel,
  };
};
