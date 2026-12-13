import type { ComponentPropsWithRef } from 'react';

import { cn } from '@/shared/utils/cn';

import { ButtonBase } from '../button';

type PopupButtonTone = 'default' | 'danger';

interface PopupButtonProps extends ComponentPropsWithRef<'button'> {
  tone?: PopupButtonTone;
}

// 팝업 하단 버튼 (Figma: Button_Popup). 되돌릴 수 없는 동작(탈퇴 등)은 danger로 표시합니다.
export const PopupButton = ({ tone = 'default', className, ...props }: PopupButtonProps) => (
  <ButtonBase
    {...props}
    className={cn(
      'min-w-0 rounded-[1rem] bg-brand-primary/15 px-[1rem] py-[1.4rem] body-sb-16',
      tone === 'danger' ? 'text-text-error' : 'text-text-white',
      className,
    )}
  />
);
