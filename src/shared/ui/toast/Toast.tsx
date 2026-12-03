import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

interface ToastProps extends ComponentPropsWithoutRef<'div'> {
  children: ReactNode;
}

export const Toast = ({ children, className, ...props }: ToastProps) => (
  <div
    {...props}
    className={cn(
      'w-fit max-w-full rounded-[4.7rem] border-[0.05rem] border-brand-primary bg-bg-primary px-[1rem] py-[0.4rem] text-center caption-rg-10 [overflow-wrap:anywhere] whitespace-pre-line text-text-white',
      className,
    )}
  >
    {children}
  </div>
);
