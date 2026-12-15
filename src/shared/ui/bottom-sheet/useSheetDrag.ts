'use client';

import type { MouseEvent, PointerEvent, RefObject } from 'react';
import { useCallback, useLayoutEffect, useRef } from 'react';

const DISMISS_DISTANCE_RATIO = 0.25;
const CLICK_TOLERANCE = 5;

interface SheetDragOptions {
  dialogRef: RefObject<HTMLDialogElement | null>;
  open: boolean;
  enabled: boolean;
  onDismiss: () => void;
}

interface SheetDragGesture {
  pointerId: number;
  startY: number;
  height: number;
  distance: number;
  hasMoved: boolean;
  handle: HTMLButtonElement;
}

export const useSheetDrag = ({ dialogRef, open, enabled, onDismiss }: SheetDragOptions) => {
  const gestureRef = useRef<SheetDragGesture | null>(null);
  const suppressClickRef = useRef(false);

  const resetDrag = useCallback(() => {
    const gesture = gestureRef.current;
    gestureRef.current = null;
    if (gesture?.handle.hasPointerCapture(gesture.pointerId)) {
      gesture.handle.releasePointerCapture(gesture.pointerId);
    }
    dialogRef.current?.removeAttribute('data-dragging');
    dialogRef.current?.style.removeProperty('--sheet-drag-offset');
  }, [dialogRef]);

  useLayoutEffect(() => resetDrag, [resetDrag, open, enabled]);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!enabled || !open || !event.isPrimary || event.button !== 0 || gestureRef.current) return;
    suppressClickRef.current = false;
    gestureRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      height: dialog.getBoundingClientRect().height,
      distance: 0,
      hasMoved: false,
      handle: event.currentTarget,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const gesture = gestureRef.current;
    const dialog = dialogRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId || !dialog) return;
    const displacement = event.clientY - gesture.startY;
    gesture.hasMoved ||= Math.abs(displacement) > CLICK_TOLERANCE;
    gesture.distance = Math.min(Math.max(0, displacement), gesture.height);
    if (!gesture.hasMoved) return;
    dialog.setAttribute('data-dragging', '');
    dialog.style.setProperty('--sheet-drag-offset', `${gesture.distance}px`);
  };

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const gesture = gestureRef.current;
    const dialog = dialogRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId || !dialog) return;
    // 손을 뗄 때의 마지막 좌표까지 반영합니다.
    handlePointerMove(event);
    suppressClickRef.current = gesture.hasMoved;
    const shouldDismiss = gesture.distance >= gesture.height * DISMISS_DISTANCE_RATIO;
    resetDrag();
    if (enabled && shouldDismiss) onDismiss();
  };

  const handlePointerCancel = (event: PointerEvent<HTMLButtonElement>) => {
    if (gestureRef.current?.pointerId !== event.pointerId) return;
    suppressClickRef.current = true;
    resetDrag();
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    // 드래그 뒤 합성되는 클릭만 제외하고 키보드 클릭은 유지합니다.
    if (event.detail !== 0 && suppressClickRef.current) {
      event.preventDefault();
      return;
    }
    if (enabled) onDismiss();
  };

  return {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerUp,
    onPointerCancel: handlePointerCancel,
    onLostPointerCapture: handlePointerCancel,
    onClick: handleClick,
  };
};
