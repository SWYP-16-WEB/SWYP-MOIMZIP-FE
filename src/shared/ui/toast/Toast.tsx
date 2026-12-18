import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

interface ToastProps extends ComponentPropsWithoutRef<'div'> {
  children: ReactNode;
}

// 한글이 음절 단위로 끊기지 않도록 어절 단위로 줄바꿈합니다(keep-all). 띄어쓰기 없이 긴 문자열(URL 등)만 글자 단위로 끊습니다.
export const Toast = ({ children, className, ...props }: ToastProps) => (
  <div
    {...props}
    className={cn(
      'w-fit max-w-[min(100%,20.3rem)] rounded-[4.7rem] border-[0.05rem] border-brand-primary bg-bg-primary px-[1.2rem] py-[0.4rem] text-center caption-rg-12 [overflow-wrap:anywhere] break-keep whitespace-pre-line text-text-white',
      className,
    )}
  >
    {children}
  </div>
);
