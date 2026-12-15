'use client';

import type { ComponentPropsWithoutRef, ReactNode, RefObject } from 'react';
import { useId } from 'react';

import { cn } from '@/shared/utils/cn';

import { ButtonBase } from '../button';
import { useBackdropDismiss } from './useBackdropDismiss';
import { useBottomSheet } from './useBottomSheet';
import { useSheetDrag } from './useSheetDrag';

type BottomSheetElementProps = Omit<
  ComponentPropsWithoutRef<'dialog'>,
  | 'open'
  | 'onClose'
  | 'onCancel'
  | 'onPointerDown'
  | 'onPointerUp'
  | 'onPointerCancel'
  | 'children'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
>;

type BottomSheetSize = 'content' | 'large';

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
  size?: BottomSheetSize;
  contentClassName?: string;
  handleClassName?: string;
  footerClassName?: string;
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
  size = 'content',
  className,
  contentClassName,
  handleClassName,
  footerClassName,
  ...props
}: BottomSheetProps) => {
  const dialogRef = useBottomSheet(open, onClose, initialFocusRef, dismissible);
  const dragHandlers = useSheetDrag({ dialogRef, open, enabled: dismissible, onDismiss: onClose });
  const titleId = useId();
  const descriptionId = useId();
  const backdropHandlers = useBackdropDismiss({ enabled: dismissible, onDismiss: onClose });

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
        // 취소할 수 없는 강제 닫기는 close 이벤트에서만 처리합니다.
        if (!event.cancelable) return;
        // open의 소유권은 호출부에 두고, ESC도 닫기 요청으로 전달합니다.
        event.preventDefault();
        event.stopPropagation();
        if (dismissible) onClose();
      }}
      {...backdropHandlers}
      className={cn(
        'fixed inset-x-0 top-auto bottom-[var(--sheet-viewport-bottom,0px)] m-0 mx-auto hidden max-h-[min(45.1rem,calc(var(--sheet-viewport-height,100dvh)-1.2rem))] w-full max-w-app bottom-sheet-motion flex-col overflow-hidden rounded-t-[1.5rem] border-0 bg-brand-secondary p-0 text-text-white backdrop:bg-bg-primary/40 open:flex',
        size === 'large' ? 'h-[45.1rem]' : 'h-auto',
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
          {...dragHandlers}
          className={cn(
            'w-full shrink-0 cursor-grab touch-none items-start pt-[1.2rem] pb-[1.3rem] select-none focus-visible:outline-offset-[-0.3rem] active:cursor-grabbing',
            handleClassName,
          )}
        >
          {handle}
        </ButtonBase>
      ) : (
        <div
          className={cn('flex shrink-0 justify-center pt-[1.2rem] pb-[1.3rem]', handleClassName)}
        >
          {handle}
        </div>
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
        <div
          className={cn(
            'shrink-0 px-[2rem] pt-[2rem] pb-[max(3.5rem,env(safe-area-inset-bottom))]',
            footerClassName,
          )}
        >
          {footer}
        </div>
      )}
    </dialog>
  );
};
