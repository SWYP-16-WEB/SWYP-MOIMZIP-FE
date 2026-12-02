'use client';

import type { ComponentPropsWithoutRef, PointerEvent, ReactNode, RefObject } from 'react';
import { useId, useRef } from 'react';

import { cn } from '@/shared/utils/cn';

import { ButtonBase } from '../button';
import { useBottomSheet } from './useBottomSheet';

type BottomSheetElementProps = Omit<
  ComponentPropsWithoutRef<'dialog'>,
  | 'open'
  | 'onClose'
  | 'onCancel'
  | 'onPointerDown'
  | 'onPointerUp'
  | 'children'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
>;

interface BottomSheetProps extends BottomSheetElementProps {
  open: boolean;
  onClose: () => void;
  /** 접근 가능한 시트 이름입니다. 화면에는 표시하지 않습니다. */
  title: string;
  description?: string;
  initialFocusRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
  footer?: ReactNode;
  dismissible?: boolean;
  contentClassName?: string;
}

export const BottomSheet = ({
  open,
  onClose,
  title,
  description,
  initialFocusRef,
  children,
  footer,
  dismissible = true,
  className,
  contentClassName,
  ...props
}: BottomSheetProps) => {
  const dialogRef = useBottomSheet(open, initialFocusRef);
  const titleId = useId();
  const descriptionId = useId();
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
      event.isPrimary && event.button === 0 && hasOutsidePointer(event) ? event.pointerId : null;
  };

  const handlePointerUp = (event: PointerEvent<HTMLDialogElement>) => {
    const startedOutside = backdropPointerRef.current === event.pointerId;
    backdropPointerRef.current = null;
    // 입력을 선택하다가 시트 밖에서 놓는 동작은 닫기로 처리하지 않습니다.
    if (dismissible && startedOutside && hasOutsidePointer(event)) onClose();
  };

  const handle = (
    <span aria-hidden='true' className='h-[0.5rem] w-[6rem] rounded-[0.8rem] bg-bg-primary/15' />
  );

  return (
    <dialog
      {...props}
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        // open의 소유권은 호출부에 두고, ESC도 닫기 요청으로 전달합니다.
        event.preventDefault();
        event.stopPropagation();
        if (dismissible) onClose();
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className={cn(
        'fixed inset-x-0 top-auto bottom-[var(--sheet-viewport-bottom,0px)] m-0 mx-auto hidden h-[45.1rem] max-h-[calc(var(--sheet-viewport-height,100dvh)-1.2rem)] w-full max-w-[45rem] flex-col overflow-hidden rounded-t-[1.5rem] border-0 bg-brand-secondary p-0 text-text-white backdrop:bg-transparent open:flex',
        className,
      )}
    >
      <h2 id={titleId} className='sr-only'>
        {title}
      </h2>
      {description && (
        <p id={descriptionId} className='sr-only'>
          {description}
        </p>
      )}
      {dismissible ? (
        <ButtonBase
          aria-label='바텀시트 닫기'
          onClick={onClose}
          className='h-[3rem] w-full shrink-0 items-start pt-[1.2rem] focus-visible:outline-offset-[-0.3rem]'
        >
          {handle}
        </ButtonBase>
      ) : (
        <div className='flex h-[3rem] shrink-0 justify-center pt-[1.2rem]'>{handle}</div>
      )}
      <div
        className={cn(
          'min-h-0 flex-1 overflow-y-auto overscroll-contain px-[2rem] pb-[2rem]',
          !footer && 'pb-[max(2rem,env(safe-area-inset-bottom))]',
          contentClassName,
        )}
      >
        {children}
      </div>
      {footer && (
        <div className='shrink-0 px-[2rem] pt-[2rem] pb-[max(3.5rem,env(safe-area-inset-bottom))]'>
          {footer}
        </div>
      )}
    </dialog>
  );
};
