'use client';

import type { ReactNode, RefObject } from 'react';
import { useId } from 'react';

import { cn } from '@/shared/utils/cn';

import { useBackdropDismiss } from '../bottom-sheet/useBackdropDismiss';
import { useModalDialog } from '../bottom-sheet/useModalDialog';
import { useScrollLock } from '../bottom-sheet/useScrollLock';

interface PopupProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  /** 하단 버튼 영역입니다. `PopupButton`을 두 개까지 넣습니다. */
  actions: ReactNode;
  /** false면 배경 클릭·ESC로 닫지 않습니다. 요청이 진행 중일 때 씁니다. */
  dismissible?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
  className?: string;
}

// 화면 가운데에 뜨는 확인 팝업 (Figma: Popup_Logout, Popup_Withdraw)
// 열고 닫는 상태는 호출부가 가지며, 배경 클릭·ESC는 onClose로 전달합니다.
export const Popup = ({
  open,
  onClose,
  title,
  description,
  actions,
  dismissible = true,
  initialFocusRef,
  className,
}: PopupProps) => {
  const { dialogRef, active } = useModalDialog({
    open,
    onClose,
    initialFocusRef,
    dismissible,
  });
  const backdropHandlers = useBackdropDismiss({ enabled: dismissible, onDismiss: onClose });
  const titleId = useId();
  const descriptionId = useId();
  useScrollLock(active);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        if (!event.cancelable) return;
        // open의 소유권은 호출부에 두고, ESC도 닫기 요청으로 전달합니다.
        event.preventDefault();
        event.stopPropagation();
        if (dismissible) onClose();
      }}
      {...backdropHandlers}
      className={cn(
        'fixed inset-0 m-auto hidden h-fit w-[calc(100%-4rem)] max-w-[32.5rem] flex-col rounded-[1rem] border-[0.1rem] border-brand-primary bg-bg-primary px-[1.4rem] pt-[2.4rem] pb-[1.6rem] text-center text-text-white backdrop:bg-bg-primary/60 open:flex',
        className,
      )}
    >
      <h2 id={titleId} className='body-sb-16'>
        {title}
      </h2>
      {description ? (
        <p id={descriptionId} className='mt-[1.6rem] caption-rg-12 break-keep'>
          {description}
        </p>
      ) : null}
      <div
        className={cn(
          'grid auto-cols-fr grid-flow-col gap-[1.5rem]',
          description ? 'mt-[1.5rem]' : 'mt-[2rem]',
        )}
      >
        {actions}
      </div>
    </dialog>
  );
};
