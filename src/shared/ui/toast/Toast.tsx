import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

interface ToastProps extends ComponentPropsWithoutRef<'div'> {
  children: ReactNode;
}

export const Toast = ({ children, className, ...props }: ToastProps) => (
  <div
    {...props}
    className={cn(
      'w-fit max-w-[min(100%,20.3rem)] rounded-[4.7rem] border-[0.05rem] border-brand-primary bg-bg-primary px-[1.2rem] py-[0.4rem] text-center caption-rg-12 [overflow-wrap:anywhere] whitespace-pre-line text-text-white',
      className,
    )}
  >
    {children}
  </div>
);
